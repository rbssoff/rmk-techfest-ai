import {
  buildInitialScenarioDescriptors,
  MOCK_CRISIS_CATALOG,
  MOCK_DAILY_SCRIPT,
  MOCK_INITIAL_BUDGET_INR,
  MOCK_INITIAL_CROWD_HYPE_PERCENT,
  MOCK_INITIAL_TEAM_ENERGY_PERCENT,
  MOCK_TOTAL_DAYS,
  type MockDayImpactVector,
  type MockDayScriptEntry,
} from '../data/mockSimulationData';
import type {
  AgentDecisionHistoryEntry,
  AiCommandCentreState,
  AiDecisionPerformanceRecord,
  AnalyticsResourcePoint,
  CrisisMonitorState,
  CrisisRecord,
  CrisisResolutionStatus,
  FinalSimulationReportData,
  ImportantDecisionOutcomeItem,
  MajorResourceChangeItem,
  SignificantCrisisReportItem,
  SimulationAnalyticsState,
  SimulationDayRecord,
  SimulationLifecycleState,
  SimulationMetricsState,
  SimulationStatusInfo,
  SimulationTimelineState,
  TimelineTurnEvent,
} from '../types/dashboard';
import {
  countCrisisStatuses,
  deriveCrisisStatistics,
  deriveScenarioDescriptors,
  selectActiveCrises,
} from '../utils/crisisStatus';
import { clampPercentage, formatInrAmount, formatInrDelta } from '../utils/formatters';

export interface MockSimulationSnapshot {
  isMockMode: true;
  currentDay: number;
  hasStarted: boolean;
  metrics: SimulationMetricsState;
  commandCentre: AiCommandCentreState;
  crisisMonitor: CrisisMonitorState;
  timeline: SimulationTimelineState;
  analytics: SimulationAnalyticsState;
  lifecycle: SimulationLifecycleState;
  statusInfo: SimulationStatusInfo;
}

const SCRIPT_BY_DAY = new Map<number, MockDayScriptEntry>(
  MOCK_DAILY_SCRIPT.map((entry) => [entry.day, entry])
);

const CRISIS_BY_CODE = new Map(
  MOCK_CRISIS_CATALOG.map((item) => [item.code, item])
);

function clampBudget(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value));
}

function clampMetricPercent(value: number): number {
  const clamped = clampPercentage(value);
  return clamped ?? 0;
}

function formatSignedPercent(value: number): string {
  const rounded = Math.round(value);
  if (rounded === 0) return '0%';
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

const REPORT_ITEM_LIMIT = 6;

// A resource shift counts as "major" once it reaches these thresholds.
const MAJOR_BUDGET_SHIFT_INR = 15000;
const MAJOR_HYPE_SHIFT_PERCENT = 6;
const MAJOR_ENERGY_SHIFT_PERCENT = 8;

type ImpactLike = {
  budgetDeltaInr?: number | null;
  crowdHypeDelta?: number | null;
  teamEnergyDelta?: number | null;
} | null | undefined;

const ZERO_IMPACT: MockDayImpactVector = {
  budgetDeltaInr: 0,
  crowdHypeDelta: 0,
  teamEnergyDelta: 0,
  daysRemainingDelta: 0,
};

/** Human-readable impact line that lists every non-zero resource change. */
function describeImpact(impact: ImpactLike): string {
  if (!impact) return 'not recorded';
  const parts: string[] = [];
  if (impact.budgetDeltaInr) parts.push(`Budget ${formatInrDelta(impact.budgetDeltaInr)}`);
  if (impact.crowdHypeDelta) parts.push(`Hype ${formatSignedPercent(impact.crowdHypeDelta)}`);
  if (impact.teamEnergyDelta) parts.push(`Energy ${formatSignedPercent(impact.teamEnergyDelta)}`);
  return parts.length > 0 ? parts.join(' · ') : 'no change';
}

/** Normalised size of an impact: 1.0 ≈ one "major" shift on a single resource. */
function impactMagnitude(impact: ImpactLike): number {
  if (!impact) return 0;
  return (
    Math.abs(impact.budgetDeltaInr ?? 0) / MAJOR_BUDGET_SHIFT_INR +
    Math.abs(impact.crowdHypeDelta ?? 0) / MAJOR_HYPE_SHIFT_PERCENT +
    Math.abs(impact.teamEnergyDelta ?? 0) / MAJOR_ENERGY_SHIFT_PERCENT
  );
}

interface ScoredReportItem<T> {
  item: T;
  score: number;
  day: number;
  order: number;
}

/**
 * Picks the most relevant entries across the WHOLE run (not the first N):
 *  1. rank all candidates by score (ties favour later simulation days),
 *  2. guarantee the terminal day (e.g. Day 0) is represented when it has candidates,
 *  3. return the winners in chronological simulation order (Day 15 → Day 0).
 */
function selectMostRelevant<T>(
  candidates: readonly ScoredReportItem<T>[],
  limit: number,
  terminalDay: number | null
): T[] {
  const ranked = [...candidates].sort(
    (a, b) => b.score - a.score || a.day - b.day || a.order - b.order
  );
  const chosen = ranked.slice(0, limit);

  if (terminalDay !== null && chosen.every((entry) => entry.day !== terminalDay)) {
    const bestTerminal = ranked.find((entry) => entry.day === terminalDay);
    if (bestTerminal) {
      if (chosen.length >= limit) chosen.pop();
      chosen.push(bestTerminal);
    }
  }

  return chosen
    .sort((a, b) => b.day - a.day || a.order - b.order)
    .map((entry) => entry.item);
}

export function selectMajorResourceChanges(
  series: readonly AnalyticsResourcePoint[],
  limit = REPORT_ITEM_LIMIT
): MajorResourceChangeItem[] {
  // Chronological order is Day 15 → Day 0 (descending day numbers).
  const chronological = [...series].sort((a, b) => b.day - a.day);
  const candidates: ScoredReportItem<MajorResourceChangeItem>[] = [];

  chronological.forEach((point, index) => {
    const prev = index > 0 ? chronological[index - 1] : null;
    const prevBudget = prev?.budgetInr ?? MOCK_INITIAL_BUDGET_INR;
    const prevHype = prev?.crowdHypePercent ?? MOCK_INITIAL_CROWD_HYPE_PERCENT;
    const prevEnergy = prev?.teamEnergyPercent ?? MOCK_INITIAL_TEAM_ENERGY_PERCENT;

    const budgetDelta = (point.budgetInr ?? prevBudget) - prevBudget;
    const hypeDelta = (point.crowdHypePercent ?? prevHype) - prevHype;
    const energyDelta = (point.teamEnergyPercent ?? prevEnergy) - prevEnergy;

    const budgetScore = Math.abs(budgetDelta) / MAJOR_BUDGET_SHIFT_INR;
    if (budgetScore >= 1 || point.isNotableBudgetShift) {
      candidates.push({
        day: point.day,
        order: 0,
        score: Math.max(budgetScore, 1),
        item: {
          id: `major-budget-day-${point.day}`,
          day: point.day,
          resource: 'Budget',
          changeSummary:
            point.budgetDeltaReason ??
            `Notable budget shift on Day ${point.day} (${formatInrDelta(budgetDelta)}).`,
          deltaText: formatInrDelta(budgetDelta),
        },
      });
    }

    const hypeScore = Math.abs(hypeDelta) / MAJOR_HYPE_SHIFT_PERCENT;
    if (hypeScore >= 1) {
      candidates.push({
        day: point.day,
        order: 1,
        score: hypeScore,
        item: {
          id: `major-hype-day-${point.day}`,
          day: point.day,
          resource: 'Crowd Hype',
          changeSummary: `Crowd excitement shifted noticeably on Day ${point.day}.`,
          deltaText: formatSignedPercent(hypeDelta),
        },
      });
    }

    const energyScore = Math.abs(energyDelta) / MAJOR_ENERGY_SHIFT_PERCENT;
    if (energyScore >= 1) {
      candidates.push({
        day: point.day,
        order: 2,
        score: energyScore,
        item: {
          id: `major-energy-day-${point.day}`,
          day: point.day,
          resource: 'Team Energy',
          changeSummary: `Team stamina shifted noticeably on Day ${point.day}.`,
          deltaText: formatSignedPercent(energyDelta),
        },
      });
    }
  });

  const terminalDay = chronological.length > 0 ? chronological[chronological.length - 1].day : null;
  return selectMostRelevant(candidates, limit, terminalDay);
}

function buildDecisionEffectSummary(decision: AiDecisionPerformanceRecord): string | null {
  if (!decision.actualImpact) return null;
  if (!decision.crisisImpact) {
    return `AI response: ${describeImpact(decision.actualImpact)}`;
  }
  return [
    `AI response: ${describeImpact(decision.actualImpact)}`,
    `Crisis impact: ${describeImpact(decision.crisisImpact)}`,
    `Final outcome: ${describeImpact(decision.finalOutcomeImpact ?? decision.actualImpact)}`,
  ].join(' | ');
}

export function selectImportantDecisions(
  comparisons: readonly AiDecisionPerformanceRecord[],
  limit = REPORT_ITEM_LIMIT
): ImportantDecisionOutcomeItem[] {
  const chronological = [...comparisons].sort((a, b) => b.day - a.day);

  const candidates: ScoredReportItem<ImportantDecisionOutcomeItem>[] = chronological.map(
    (decision, index) => {
      const expected = decision.expectedImpact;
      const actual = decision.actualImpact;
      const surprise = impactMagnitude({
        budgetDeltaInr: (actual?.budgetDeltaInr ?? 0) - (expected?.budgetDeltaInr ?? 0),
        crowdHypeDelta: (actual?.crowdHypeDelta ?? 0) - (expected?.crowdHypeDelta ?? 0),
        teamEnergyDelta: (actual?.teamEnergyDelta ?? 0) - (expected?.teamEnergyDelta ?? 0),
      });
      // Responding to a crisis matters more than routine planning.
      const crisisBonus = decision.crisisImpact ? 1.5 : 0;
      const score =
        impactMagnitude(decision.finalOutcomeImpact ?? decision.actualImpact) +
        surprise +
        crisisBonus;

      return {
        day: decision.day,
        order: index,
        score,
        item: {
          id: `report-decision-${decision.id}`,
          day: decision.day,
          actionTitle: decision.actionTitle,
          actualOutcome: decision.outcomeStatus,
          resourceEffectSummary: buildDecisionEffectSummary(decision),
        },
      };
    }
  );

  const terminalDay =
    chronological.length > 0 ? chronological[chronological.length - 1].day : null;
  return selectMostRelevant(candidates, limit, terminalDay);
}

function buildFinalReport(
  finalStatus: 'Completed' | 'Failed',
  endedOnDay: number,
  finalBudgetInr: number,
  finalCrowdHypePercent: number,
  finalTeamEnergyPercent: number,
  crisisHistory: readonly CrisisRecord[],
  comparisons: readonly AiDecisionPerformanceRecord[],
  series: readonly AnalyticsResourcePoint[],
  failureReason: string | null
): FinalSimulationReportData {
  const reachedDayZero = finalStatus === 'Completed' && endedOnDay === 0;
  const crisisCounts = countCrisisStatuses(crisisHistory);

  const significantCrises: SignificantCrisisReportItem[] = crisisHistory.map((crisis) => ({
    id: `report-crisis-${crisis.id}`,
    day: crisis.simulationDay,
    title: crisis.title,
    severity: crisis.severity,
    resolutionStatus: crisis.status,
    impactSummary: crisis.actualImpact
      ? `Crisis impact: ${describeImpact(crisis.actualImpact)} | Final outcome: ${describeImpact(
          crisis.finalOutcomeImpact ?? crisis.actualImpact
        )}`
      : crisis.description,
  }));

  const crisisBreakdown = `${crisisCounts.resolved} resolved, ${crisisCounts.mitigated} mitigated, ${crisisCounts.active} still active`;

  const overallPerformanceSummary = reachedDayZero
    ? `DEMO / MOCK DATA Summary: Completed the full 15-day RMK TECHFEST simulation with ${formatInrAmount(
        finalBudgetInr
      )} remaining, ${finalCrowdHypePercent}% Crowd Hype, and ${finalTeamEnergyPercent}% Team Energy after facing ${crisisHistory.length} event crises (${crisisBreakdown}).`
    : `DEMO / MOCK DATA Summary: Simulation stopped early on Day ${endedOnDay}. ${
        failureReason ?? 'A critical resource ran out before Event Day.'
      } Crises faced: ${crisisHistory.length} (${crisisBreakdown}).`;

  return {
    finalStatus,
    reachedDayZero,
    endedOnDay,
    finalBudgetInr,
    finalCrowdHypePercent,
    finalTeamEnergyPercent,
    totalCrisesGenerated: crisisCounts.total,
    totalCrisesResolved: crisisCounts.resolved,
    totalCrisesMitigated: crisisCounts.mitigated,
    totalCrisesActive: crisisCounts.active,
    totalAiDecisionsMade: comparisons.length,
    initialVsFinal: {
      initialBudgetInr: MOCK_INITIAL_BUDGET_INR,
      finalBudgetInr,
      initialCrowdHypePercent: MOCK_INITIAL_CROWD_HYPE_PERCENT,
      finalCrowdHypePercent,
      initialTeamEnergyPercent: MOCK_INITIAL_TEAM_ENERGY_PERCENT,
      finalTeamEnergyPercent,
    },
    majorResourceChanges: selectMajorResourceChanges(series),
    significantCrises,
    importantDecisions: selectImportantDecisions(comparisons),
    overallPerformanceSummary,
    failureOrTerminationReason: failureReason,
    generatedAt: new Date().toISOString(),
  };
}

export function createInitialMockSnapshot(
  feedbackMessage: string | null = null,
  feedbackTone: SimulationLifecycleState['feedbackTone'] = 'neutral'
): MockSimulationSnapshot {
  const scenarios = buildInitialScenarioDescriptors();

  return {
    isMockMode: true,
    currentDay: MOCK_TOTAL_DAYS,
    hasStarted: false,
    metrics: {
      budgetInr: MOCK_INITIAL_BUDGET_INR,
      budgetDeltaInr: 0,
      crowdHypePercent: MOCK_INITIAL_CROWD_HYPE_PERCENT,
      crowdHypeDelta: 0,
      teamEnergyPercent: MOCK_INITIAL_TEAM_ENERGY_PERCENT,
      teamEnergyDelta: 0,
      daysRemaining: MOCK_TOTAL_DAYS,
      totalDays: MOCK_TOTAL_DAYS,
    },
    commandCentre: {
      agentStatus: {
        status: 'Standby',
        currentDay: MOCK_TOTAL_DAYS,
        totalDays: MOCK_TOTAL_DAYS,
        description:
          'DEMO / MOCK DATA: Ready on Day 15. Click Start Simulation to watch the sample 15-day event simulation.',
      },
      currentSituation: {
        budgetInr: MOCK_INITIAL_BUDGET_INR,
        crowdHypePercent: MOCK_INITIAL_CROWD_HYPE_PERCENT,
        teamEnergyPercent: MOCK_INITIAL_TEAM_ENERGY_PERCENT,
        currentCrisis: 'None — Ready to begin Day 15',
        daysRemaining: MOCK_TOTAL_DAYS,
      },
      aiDecision: {
        selectedAction: null,
        explanation: null,
        intendedObjective: null,
      },
      expectedImpact: {
        budgetDeltaInr: null,
        crowdHypeDelta: null,
        teamEnergyDelta: null,
      },
      decisionHistory: [],
    },
    crisisMonitor: {
      activeCrises: [],
      statistics: {
        totalGenerated: 0,
        resolvedCount: 0,
        mitigatedCount: 0,
        activeCount: 0,
        pendingCount: 0,
      },
      history: [],
      registeredScenarios: scenarios,
      expectedScenarioCapacity: MOCK_CRISIS_CATALOG.length,
    },
    timeline: {
      currentDay: MOCK_TOTAL_DAYS,
      totalDays: MOCK_TOTAL_DAYS,
      simulationStatus: 'Not Started',
      days: [],
      outcome: {
        reachedDayZero: null,
        finalBudgetInr: null,
        finalCrowdHypePercent: null,
        finalTeamEnergyPercent: null,
        overallResult: null,
      },
    },
    analytics: {
      totalDays: MOCK_TOTAL_DAYS,
      series: [],
      decisionsMadeCount: 0,
      decisionComparisons: [],
      summary: {
        finalBudgetInr: null,
        finalCrowdHypePercent: null,
        finalTeamEnergyPercent: null,
        totalCrisesEncountered: 0,
        totalCrisesResolved: 0,
        totalCrisesMitigated: 0,
        reachedDayZero: null,
        overallOutcome: null,
      },
    },
    lifecycle: {
      status: 'Ready',
      currentDay: MOCK_TOTAL_DAYS,
      totalDays: MOCK_TOTAL_DAYS,
      backendConfirmedEnded: false,
      lastFeedback: feedbackMessage,
      feedbackTone,
      finalReport: null,
    },
    statusInfo: {
      state: 'standby',
      label: 'Ready',
      detail: 'DEMO / MOCK DATA · Ready on Day 15',
    },
  };
}

export function processMockDayTurn(
  prev: MockSimulationSnapshot,
  dayToProcess: number
): MockSimulationSnapshot {
  const script = SCRIPT_BY_DAY.get(dayToProcess);
  if (!script) {
    return prev;
  }

  const startBudget = prev.metrics.budgetInr ?? MOCK_INITIAL_BUDGET_INR;
  const startHype = prev.metrics.crowdHypePercent ?? MOCK_INITIAL_CROWD_HYPE_PERCENT;
  const startEnergy = prev.metrics.teamEnergyPercent ?? MOCK_INITIAL_TEAM_ENERGY_PERCENT;

  // Step A: Passive daily resource change
  const afterPassiveBudget = clampBudget(startBudget + script.passiveChange.budgetDeltaInr);
  const afterPassiveHype = clampMetricPercent(startHype + script.passiveChange.crowdHypeDelta);
  const afterPassiveEnergy = clampMetricPercent(startEnergy + script.passiveChange.teamEnergyDelta);

  // Step B: Crisis (if scheduled). Its damage is tracked separately from the AI response.
  const crisisDef = script.crisisCode ? CRISIS_BY_CODE.get(script.crisisCode) : undefined;
  const crisisEstimated: MockDayImpactVector = crisisDef
    ? (script.crisisEstimatedImpact ?? ZERO_IMPACT)
    : ZERO_IMPACT;
  const crisisDamage: MockDayImpactVector = crisisDef
    ? (script.crisisActualImpact ?? script.crisisEstimatedImpact ?? ZERO_IMPACT)
    : ZERO_IMPACT;

  // Step C: AI decision. aiResponse is the decision's OWN effect (not the crisis damage).
  const aiResponse = script.aiDecision.actualImpact;

  // Step D: Final actual outcome = crisis damage + AI response, applied after passive changes.
  const finalBudget = clampBudget(
    afterPassiveBudget + crisisDamage.budgetDeltaInr + aiResponse.budgetDeltaInr
  );
  const finalHype = clampMetricPercent(
    afterPassiveHype + crisisDamage.crowdHypeDelta + aiResponse.crowdHypeDelta
  );
  const finalEnergy = clampMetricPercent(
    afterPassiveEnergy + crisisDamage.teamEnergyDelta + aiResponse.teamEnergyDelta
  );

  // What was really applied (after the 0 / 0-100 limits) so every display matches the state.
  const appliedOutcome: MockDayImpactVector = {
    budgetDeltaInr: finalBudget - afterPassiveBudget,
    crowdHypeDelta: finalHype - afterPassiveHype,
    teamEnergyDelta: finalEnergy - afterPassiveEnergy,
    daysRemainingDelta: 0,
  };
  const outcomeWasLimited =
    appliedOutcome.budgetDeltaInr !== crisisDamage.budgetDeltaInr + aiResponse.budgetDeltaInr ||
    appliedOutcome.crowdHypeDelta !== crisisDamage.crowdHypeDelta + aiResponse.crowdHypeDelta ||
    appliedOutcome.teamEnergyDelta !== crisisDamage.teamEnergyDelta + aiResponse.teamEnergyDelta;

  const dayBudgetDelta = finalBudget - startBudget;
  const dayHypeDelta = finalHype - startHype;
  const dayEnergyDelta = finalEnergy - startEnergy;

  // Step 7 End Conditions: Budget == 0, Team Energy == 0, or Day 0 reached
  let nextLifecycleStatus: SimulationLifecycleState['status'] = 'Running';
  let nextRunStatus: SimulationTimelineState['simulationStatus'] = 'Running';
  let failureReason: string | null = null;

  if (finalBudget <= 0) {
    nextLifecycleStatus = 'Failed';
    nextRunStatus = 'Halted';
    failureReason = `Simulation failed on Day ${dayToProcess} because the budget reached ₹0.`;
  } else if (finalEnergy <= 0) {
    nextLifecycleStatus = 'Failed';
    nextRunStatus = 'Halted';
    failureReason = `Simulation failed on Day ${dayToProcess} because Team Energy dropped to 0%.`;
  } else if (dayToProcess === 0) {
    nextLifecycleStatus = 'Completed';
    nextRunStatus = 'Completed';
  }

  const isEnded = nextLifecycleStatus === 'Completed' || nextLifecycleStatus === 'Failed';

  // Crisis status: a crisis the run could not survive stays Active (unresolved);
  // otherwise it is the outcome of the AI response (Resolved or Mitigated).
  let crisisRecord: CrisisRecord | null = null;
  if (crisisDef) {
    const status: CrisisResolutionStatus =
      nextLifecycleStatus === 'Failed' ? 'Active' : (script.crisisOutcomeStatus ?? 'Resolved');

    crisisRecord = {
      id: `mock-crisis-day-${dayToProcess}-${crisisDef.code}`,
      scenarioCode: crisisDef.code,
      title: crisisDef.title,
      category: crisisDef.category,
      severity: crisisDef.severity,
      simulationDay: dayToProcess,
      description: crisisDef.description,
      status,
      affectedResources: crisisDef.affectedResources,
      estimatedImpact: {
        budgetDeltaInr: crisisEstimated.budgetDeltaInr,
        crowdHypeDelta: crisisEstimated.crowdHypeDelta,
        teamEnergyDelta: crisisEstimated.teamEnergyDelta,
        daysRemainingDelta: crisisEstimated.daysRemainingDelta ?? 0,
      },
      actualImpact: {
        budgetDeltaInr: crisisDamage.budgetDeltaInr,
        crowdHypeDelta: crisisDamage.crowdHypeDelta,
        teamEnergyDelta: crisisDamage.teamEnergyDelta,
        daysRemainingDelta: crisisDamage.daysRemainingDelta ?? 0,
      },
      aiResponseImpact: {
        budgetDeltaInr: aiResponse.budgetDeltaInr,
        crowdHypeDelta: aiResponse.crowdHypeDelta,
        teamEnergyDelta: aiResponse.teamEnergyDelta,
        daysRemainingDelta: aiResponse.daysRemainingDelta ?? 0,
      },
      finalOutcomeImpact: {
        budgetDeltaInr: appliedOutcome.budgetDeltaInr,
        crowdHypeDelta: appliedOutcome.crowdHypeDelta,
        teamEnergyDelta: appliedOutcome.teamEnergyDelta,
        daysRemainingDelta: 0,
      },
    };
  }

  // The decision's result label follows the crisis status so panels never disagree.
  const decisionOutcomeStatus =
    crisisRecord &&
    (script.aiDecision.outcomeStatus === 'Resolved' ||
      script.aiDecision.outcomeStatus === 'Mitigated' ||
      crisisRecord.status === 'Active')
      ? crisisRecord.status
      : script.aiDecision.outcomeStatus;

  // Step F & G: Build chronological Turn Events for Simulation Timeline
  const outcomeDescription = [
    script.aiDecision.outcomeSummary,
    crisisRecord
      ? `Crisis impact: ${describeImpact(crisisDamage)}. AI response: ${describeImpact(
          aiResponse
        )}. Final outcome: ${describeImpact(appliedOutcome)}.`
      : null,
    outcomeWasLimited ? 'Final outcome was limited by a resource floor or ceiling.' : null,
  ]
    .filter((part): part is string => part !== null)
    .join(' ');

  const turnEvents: TimelineTurnEvent[] = [
    {
      id: `evt-day-${dayToProcess}-1-passive`,
      eventType: 'Passive Resource Change',
      simulationDay: dayToProcess,
      timestampOrTurnOrder: `Day ${dayToProcess} · Step 1`,
      description: script.passiveChange.summary,
      resourceChanges: {
        budgetDeltaInr: script.passiveChange.budgetDeltaInr,
        crowdHypeDelta: script.passiveChange.crowdHypeDelta,
        teamEnergyDelta: script.passiveChange.teamEnergyDelta,
      },
    },
  ];

  if (crisisRecord) {
    turnEvents.push({
      id: `evt-day-${dayToProcess}-2-crisis`,
      eventType: 'Crisis Generation',
      simulationDay: dayToProcess,
      timestampOrTurnOrder: `Day ${dayToProcess} · Step 2`,
      relatedReference: `${crisisRecord.scenarioCode} · ${crisisRecord.severity} · Estimated crisis impact before AI response`,
      description: `${crisisRecord.title}: ${crisisRecord.description}`,
      resourceChanges: {
        budgetDeltaInr: crisisRecord.estimatedImpact.budgetDeltaInr,
        crowdHypeDelta: crisisRecord.estimatedImpact.crowdHypeDelta,
        teamEnergyDelta: crisisRecord.estimatedImpact.teamEnergyDelta,
      },
    });
  }

  turnEvents.push(
    {
      id: `evt-day-${dayToProcess}-3-decision`,
      eventType: 'AI Strategic Decision',
      simulationDay: dayToProcess,
      timestampOrTurnOrder: `Day ${dayToProcess} · Step ${crisisRecord ? 3 : 2}`,
      relatedReference: 'DEMO / MOCK DATA · Sample AI Decision',
      description: `${script.aiDecision.selectedAction} — ${script.aiDecision.explanation}`,
    },
    {
      id: `evt-day-${dayToProcess}-4-outcome`,
      eventType: 'Action Outcome',
      simulationDay: dayToProcess,
      timestampOrTurnOrder: `Day ${dayToProcess} · Step ${crisisRecord ? 4 : 3}`,
      relatedReference: crisisRecord
        ? `${decisionOutcomeStatus} · Final outcome (crisis + AI response)`
        : decisionOutcomeStatus,
      description: outcomeDescription,
      resourceChanges: {
        budgetDeltaInr: appliedOutcome.budgetDeltaInr,
        crowdHypeDelta: appliedOutcome.crowdHypeDelta,
        teamEnergyDelta: appliedOutcome.teamEnergyDelta,
      },
    },
    {
      id: `evt-day-${dayToProcess}-5-state`,
      eventType: 'Updated Resource State',
      simulationDay: dayToProcess,
      timestampOrTurnOrder: `Day ${dayToProcess} · End of Day`,
      description: `Day ${dayToProcess} ended with ${formatInrAmount(
        finalBudget
      )} budget, ${finalHype}% Crowd Hype, and ${finalEnergy}% Team Energy.`,
      resourceChanges: {
        budgetDeltaInr: dayBudgetDelta,
        crowdHypeDelta: dayHypeDelta,
        teamEnergyDelta: dayEnergyDelta,
      },
    }
  );

  // Update accumulated histories. Every crisis count below is derived from these records.
  const nextCrisisHistory = crisisRecord
    ? [...prev.crisisMonitor.history, crisisRecord]
    : [...prev.crisisMonitor.history];

  const crisisStatistics = deriveCrisisStatistics(nextCrisisHistory);
  const updatedScenarios = deriveScenarioDescriptors(
    buildInitialScenarioDescriptors(),
    nextCrisisHistory
  );

  const nextDecisionHistory: AgentDecisionHistoryEntry[] = [
    {
      id: `decision-hist-day-${dayToProcess}`,
      day: dayToProcess,
      crisis: crisisRecord ? crisisRecord.title : 'Routine Day Planning',
      selectedAction: script.aiDecision.selectedAction,
    },
    ...prev.commandCentre.decisionHistory,
  ];

  const nextComparisonRecord: AiDecisionPerformanceRecord = {
    id: `perf-day-${dayToProcess}`,
    day: dayToProcess,
    actionTitle: script.aiDecision.selectedAction,
    outcomeStatus: decisionOutcomeStatus,
    expectedImpact: {
      budgetDeltaInr: script.aiDecision.expectedImpact.budgetDeltaInr,
      crowdHypeDelta: script.aiDecision.expectedImpact.crowdHypeDelta,
      teamEnergyDelta: script.aiDecision.expectedImpact.teamEnergyDelta,
    },
    actualImpact: {
      budgetDeltaInr: aiResponse.budgetDeltaInr,
      crowdHypeDelta: aiResponse.crowdHypeDelta,
      teamEnergyDelta: aiResponse.teamEnergyDelta,
    },
    crisisImpact: crisisRecord
      ? {
          budgetDeltaInr: crisisDamage.budgetDeltaInr,
          crowdHypeDelta: crisisDamage.crowdHypeDelta,
          teamEnergyDelta: crisisDamage.teamEnergyDelta,
        }
      : null,
    finalOutcomeImpact: {
      budgetDeltaInr: appliedOutcome.budgetDeltaInr,
      crowdHypeDelta: appliedOutcome.crowdHypeDelta,
      teamEnergyDelta: appliedOutcome.teamEnergyDelta,
    },
  };

  const nextComparisons: AiDecisionPerformanceRecord[] = [
    ...prev.analytics.decisionComparisons,
    nextComparisonRecord,
  ];

  const existingDays = prev.timeline.days.map((record) => ({
    ...record,
    status: 'completed' as const,
  }));

  const newDayRecord: SimulationDayRecord = {
    day: dayToProcess,
    status: isEnded ? 'completed' : 'current',
    events: turnEvents,
    resourceSnapshot: {
      budgetInr: finalBudget,
      crowdHypePercent: finalHype,
      teamEnergyPercent: finalEnergy,
    },
  };

  const nextDays: SimulationDayRecord[] = [...existingDays, newDayRecord];

  // Replace Day 15 baseline point when Day 15 executes, otherwise append
  const filteredSeries = prev.analytics.series.filter((pt) => pt.day !== dayToProcess);
  const nextSeries: AnalyticsResourcePoint[] = [
    ...filteredSeries,
    {
      day: dayToProcess,
      budgetInr: finalBudget,
      crowdHypePercent: finalHype,
      teamEnergyPercent: finalEnergy,
      budgetDeltaReason: script.notableBudgetReason ?? script.passiveChange.summary,
      isNotableBudgetShift: Boolean(script.notableBudgetReason),
    },
  ].sort((a, b) => b.day - a.day);

  const finalReport = isEnded
    ? buildFinalReport(
        nextLifecycleStatus === 'Failed' ? 'Failed' : 'Completed',
        dayToProcess,
        finalBudget,
        finalHype,
        finalEnergy,
        nextCrisisHistory,
        nextComparisons,
        nextSeries,
        failureReason
      )
    : null;

  const overallOutcomeLabel =
    nextLifecycleStatus === 'Completed'
      ? 'Event Completed Successfully (Demo Run)'
      : nextLifecycleStatus === 'Failed'
        ? 'Simulation Ended Early (Resource Depleted)'
        : null;

  const lastFeedback =
    nextLifecycleStatus === 'Completed'
      ? 'DEMO / MOCK DATA: Reached Day 0! The Final Event Report is now unlocked below.'
      : nextLifecycleStatus === 'Failed'
        ? `DEMO / MOCK DATA: ${failureReason}`
        : crisisRecord
          ? `DEMO / MOCK DATA · Day ${dayToProcess}: ${crisisRecord.title} ${crisisRecord.status.toLowerCase()} (${script.aiDecision.selectedAction}).`
          : `DEMO / MOCK DATA · Day ${dayToProcess} completed (${formatInrAmount(finalBudget)} remaining).`;

  const feedbackTone: SimulationLifecycleState['feedbackTone'] =
    nextLifecycleStatus === 'Failed'
      ? 'error'
      : nextLifecycleStatus === 'Completed'
        ? 'success'
        : 'neutral';

  return {
    isMockMode: true,
    currentDay: dayToProcess,
    hasStarted: true,
    metrics: {
      budgetInr: finalBudget,
      budgetDeltaInr: dayBudgetDelta,
      crowdHypePercent: finalHype,
      crowdHypeDelta: dayHypeDelta,
      teamEnergyPercent: finalEnergy,
      teamEnergyDelta: dayEnergyDelta,
      daysRemaining: dayToProcess,
      totalDays: MOCK_TOTAL_DAYS,
    },
    commandCentre: {
      agentStatus: {
        status: nextLifecycleStatus === 'Failed' ? 'Error' : 'Decision Made',
        currentDay: dayToProcess,
        totalDays: MOCK_TOTAL_DAYS,
        description:
          nextLifecycleStatus === 'Completed'
            ? 'DEMO / MOCK DATA: Day 0 reached! All 15 simulation days completed successfully.'
            : nextLifecycleStatus === 'Failed'
              ? `DEMO / MOCK DATA: ${failureReason}`
              : `DEMO / MOCK DATA · Sample Day ${dayToProcess} decision applied (${decisionOutcomeStatus}).`,
      },
      currentSituation: {
        budgetInr: finalBudget,
        crowdHypePercent: finalHype,
        teamEnergyPercent: finalEnergy,
        currentCrisis: crisisRecord
          ? `${crisisRecord.title} (${crisisRecord.status})`
          : 'No crisis today — Routine planning',
        daysRemaining: dayToProcess,
      },
      aiDecision: {
        selectedAction: script.aiDecision.selectedAction,
        explanation: script.aiDecision.explanation,
        intendedObjective: script.aiDecision.intendedObjective,
      },
      expectedImpact: {
        budgetDeltaInr: script.aiDecision.expectedImpact.budgetDeltaInr,
        crowdHypeDelta: script.aiDecision.expectedImpact.crowdHypeDelta,
        teamEnergyDelta: script.aiDecision.expectedImpact.teamEnergyDelta,
      },
      decisionHistory: nextDecisionHistory,
    },
    crisisMonitor: {
      // Only crises that are genuinely still unresolved are "active".
      activeCrises: selectActiveCrises(nextCrisisHistory),
      statistics: crisisStatistics,
      history: nextCrisisHistory,
      registeredScenarios: updatedScenarios,
      expectedScenarioCapacity: MOCK_CRISIS_CATALOG.length,
    },
    timeline: {
      currentDay: dayToProcess,
      totalDays: MOCK_TOTAL_DAYS,
      simulationStatus: nextRunStatus,
      days: nextDays,
      outcome: {
        reachedDayZero: isEnded ? nextLifecycleStatus === 'Completed' : null,
        finalBudgetInr: isEnded ? finalBudget : null,
        finalCrowdHypePercent: isEnded ? finalHype : null,
        finalTeamEnergyPercent: isEnded ? finalEnergy : null,
        overallResult: overallOutcomeLabel,
      },
    },
    analytics: {
      totalDays: MOCK_TOTAL_DAYS,
      series: nextSeries,
      decisionsMadeCount: nextComparisons.length,
      decisionComparisons: nextComparisons,
      summary: {
        finalBudgetInr: isEnded ? finalBudget : null,
        finalCrowdHypePercent: isEnded ? finalHype : null,
        finalTeamEnergyPercent: isEnded ? finalEnergy : null,
        totalCrisesEncountered: crisisStatistics.totalGenerated,
        totalCrisesResolved: crisisStatistics.resolvedCount,
        totalCrisesMitigated: crisisStatistics.mitigatedCount,
        reachedDayZero: isEnded ? nextLifecycleStatus === 'Completed' : null,
        overallOutcome: overallOutcomeLabel,
      },
    },
    lifecycle: {
      status: nextLifecycleStatus,
      currentDay: dayToProcess,
      totalDays: MOCK_TOTAL_DAYS,
      backendConfirmedEnded: isEnded,
      lastFeedback,
      feedbackTone,
      finalReport,
    },
    statusInfo: {
      state:
        nextLifecycleStatus === 'Completed'
          ? 'ready'
          : nextLifecycleStatus === 'Failed'
            ? 'paused'
            : 'active',
      label: nextLifecycleStatus,
      detail: `DEMO / MOCK DATA · Day ${dayToProcess} of ${MOCK_TOTAL_DAYS}`,
    },
  };
}
