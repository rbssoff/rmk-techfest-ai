export type SectionId =
  | 'overview'
  | 'ai-monitor'
  | 'crises'
  | 'timeline'
  | 'analytics'
  | 'controls';

export type SimulationStatusKind = 'standby' | 'ready' | 'paused' | 'active';

export interface SimulationStatusInfo {
  state: SimulationStatusKind;
  label: string;
  detail: string;
}

export interface DashboardSectionMeta {
  id: SectionId;
  index: string;
  navLabel: string;
  title: string;
  subtitle: string;
  accentTone: 'champagne' | 'amber' | 'mauve' | 'plum' | 'blush';
}

export interface PlaceholderSlotSpec {
  id: string;
  label: string;
  description: string;
  reservedType: string;
}

export interface SimulationMetricsState {
  budgetInr: number | null;
  budgetDeltaInr: number | null;
  crowdHypePercent: number | null;
  crowdHypeDelta: number | null;
  teamEnergyPercent: number | null;
  teamEnergyDelta: number | null;
  daysRemaining: number | null;
  totalDays: number;
}

export type AgentStatusKind = 'Standby' | 'Thinking' | 'Decision Made' | 'Error';

export interface AgentStatusSnapshot {
  status: AgentStatusKind;
  currentDay: number | null;
  totalDays: number;
  description: string;
}

export interface AgentCurrentSituation {
  budgetInr: number | null;
  crowdHypePercent: number | null;
  teamEnergyPercent: number | null;
  currentCrisis: string | null;
  daysRemaining: number | null;
}

export interface AgentDecisionDetail {
  selectedAction: string | null;
  explanation: string | null;
  intendedObjective: string | null;
}

export interface AgentExpectedImpact {
  budgetDeltaInr: number | null;
  crowdHypeDelta: number | null;
  teamEnergyDelta: number | null;
}

export interface AgentDecisionHistoryEntry {
  id: string;
  day: number;
  crisis: string;
  selectedAction: string;
}

export interface AiCommandCentreState {
  agentStatus: AgentStatusSnapshot;
  currentSituation: AgentCurrentSituation;
  aiDecision: AgentDecisionDetail;
  expectedImpact: AgentExpectedImpact;
  decisionHistory: readonly AgentDecisionHistoryEntry[];
}

export type CrisisSeverity = 'Low' | 'Moderate' | 'High' | 'Critical' | (string & {});

export type CrisisResolutionStatus =
  | 'Active'
  | 'Pending'
  | 'Resolved'
  | 'Mitigated'
  | 'Escalated'
  | (string & {});

export interface CrisisResourceImpactMetrics {
  budgetDeltaInr: number | null;
  crowdHypeDelta: number | null;
  teamEnergyDelta: number | null;
  daysRemainingDelta: number | null;
}

export interface CrisisRecord {
  id: string;
  scenarioCode?: string;
  title: string;
  category: string;
  severity: CrisisSeverity;
  simulationDay: number;
  description: string;
  status: CrisisResolutionStatus;
  affectedResources: readonly string[];
  /** Estimated damage the crisis itself causes, before any AI response. */
  estimatedImpact: CrisisResourceImpactMetrics;
  /** Actual damage the crisis itself caused, before any AI response. */
  actualImpact: CrisisResourceImpactMetrics | null;
  /** Actual effect of the AI's response to this crisis (separate from the crisis damage). */
  aiResponseImpact?: CrisisResourceImpactMetrics | null;
  /** Actual net effect applied to resources once the crisis and the AI response are combined. */
  finalOutcomeImpact?: CrisisResourceImpactMetrics | null;
}

export interface CrisisStatisticsSummary {
  totalGenerated: number | null;
  /** Crises with status 'Resolved' only (mitigated crises are counted separately). */
  resolvedCount: number | null;
  /** Crises with status 'Mitigated': contained, but residual damage remains. */
  mitigatedCount?: number | null;
  activeCount: number | null;
  pendingCount: number | null;
}

export interface CrisisScenarioDescriptor {
  id: string;
  code?: string;
  title: string;
  category: string;
  severity: CrisisSeverity;
  affectedResources: readonly string[];
  status: 'Standby' | 'Triggered' | 'Active' | 'Mitigated' | 'Resolved' | (string & {});
}

export interface CrisisMonitorState {
  activeCrises: readonly CrisisRecord[];
  statistics: CrisisStatisticsSummary;
  history: readonly CrisisRecord[];
  registeredScenarios: readonly CrisisScenarioDescriptor[];
  expectedScenarioCapacity: number;
}

export type SimulationRunStatus =
  | 'Not Started'
  | 'Running'
  | 'Paused'
  | 'Completed'
  | 'Halted'
  | (string & {});

export type TimelineEventType =
  | 'Passive Resource Change'
  | 'Crisis Generation'
  | 'AI Strategic Decision'
  | 'Action Outcome'
  | 'Updated Resource State'
  | (string & {});

export interface TimelineResourceDelta {
  budgetDeltaInr?: number | null;
  crowdHypeDelta?: number | null;
  teamEnergyDelta?: number | null;
}

export interface TimelineResourceSnapshot {
  budgetInr: number | null;
  crowdHypePercent: number | null;
  teamEnergyPercent: number | null;
}

export interface TimelineTurnEvent {
  id: string;
  eventType: TimelineEventType;
  simulationDay: number;
  description: string;
  timestampOrTurnOrder?: string | number | null;
  relatedReference?: string | null;
  resourceChanges?: TimelineResourceDelta | null;
}

export type TimelineDayStatus = 'completed' | 'current' | 'upcoming';

export interface SimulationDayRecord {
  day: number;
  status?: TimelineDayStatus;
  events: readonly TimelineTurnEvent[];
  resourceSnapshot: TimelineResourceSnapshot | null;
}

export interface SimulationOutcomeSummary {
  reachedDayZero: boolean | null;
  finalBudgetInr: number | null;
  finalCrowdHypePercent: number | null;
  finalTeamEnergyPercent: number | null;
  overallResult: string | null;
}

export interface SimulationTimelineState {
  currentDay: number | null;
  totalDays: number;
  simulationStatus: SimulationRunStatus;
  days: readonly SimulationDayRecord[];
  outcome: SimulationOutcomeSummary;
}

export interface AnalyticsResourcePoint {
  day: number;
  budgetInr: number | null;
  crowdHypePercent: number | null;
  teamEnergyPercent: number | null;
  budgetDeltaReason?: string | null;
  isNotableBudgetShift?: boolean;
}

export interface AiDecisionImpactMetrics {
  budgetDeltaInr?: number | null;
  crowdHypeDelta?: number | null;
  teamEnergyDelta?: number | null;
}

export interface AiDecisionPerformanceRecord {
  id: string;
  day: number;
  actionTitle: string;
  outcomeStatus: string | null;
  /** Expected effect of the AI's own action. */
  expectedImpact: AiDecisionImpactMetrics | null;
  /** Actual effect of the AI's own action. */
  actualImpact: AiDecisionImpactMetrics | null;
  /** Actual crisis damage the AI was responding to, when the decision was made on a crisis day. */
  crisisImpact?: AiDecisionImpactMetrics | null;
  /** Actual net effect applied that day (crisis damage + AI response). */
  finalOutcomeImpact?: AiDecisionImpactMetrics | null;
}

export interface AnalyticsSummarySnapshot {
  finalBudgetInr: number | null;
  finalCrowdHypePercent: number | null;
  finalTeamEnergyPercent: number | null;
  totalCrisesEncountered: number | null;
  totalCrisesResolved: number | null;
  totalCrisesMitigated?: number | null;
  reachedDayZero: boolean | null;
  overallOutcome: string | null;
}

export interface SimulationAnalyticsState {
  totalDays: number;
  series: readonly AnalyticsResourcePoint[];
  decisionsMadeCount: number | null;
  decisionComparisons: readonly AiDecisionPerformanceRecord[];
  summary: AnalyticsSummarySnapshot;
}

export type SimulationLifecycleStatus =
  | 'Ready'
  | 'Running'
  | 'Paused'
  | 'Completed'
  | 'Failed';

export type SimulationLifecycleAction = 'start' | 'pause' | 'resume' | 'reset';

export interface ResourceInitialVsFinalComparison {
  initialBudgetInr: number | null;
  finalBudgetInr: number | null;
  initialCrowdHypePercent: number | null;
  finalCrowdHypePercent: number | null;
  initialTeamEnergyPercent: number | null;
  finalTeamEnergyPercent: number | null;
}

export interface MajorResourceChangeItem {
  id: string;
  day: number;
  resource: 'Budget' | 'Crowd Hype' | 'Team Energy' | (string & {});
  changeSummary: string;
  deltaText?: string | null;
}

export interface SignificantCrisisReportItem {
  id: string;
  day: number;
  title: string;
  severity: string;
  resolutionStatus: string;
  impactSummary?: string | null;
}

export interface ImportantDecisionOutcomeItem {
  id: string;
  day: number;
  actionTitle: string;
  actualOutcome: string | null;
  resourceEffectSummary?: string | null;
}

export interface FinalSimulationReportData {
  finalStatus: 'Completed' | 'Failed';
  reachedDayZero: boolean;
  endedOnDay: number | null;
  finalBudgetInr: number | null;
  finalCrowdHypePercent: number | null;
  finalTeamEnergyPercent: number | null;
  totalCrisesGenerated: number | null;
  totalCrisesResolved: number | null;
  totalCrisesMitigated?: number | null;
  totalCrisesActive?: number | null;
  totalAiDecisionsMade: number | null;
  initialVsFinal: ResourceInitialVsFinalComparison;
  majorResourceChanges: readonly MajorResourceChangeItem[];
  significantCrises: readonly SignificantCrisisReportItem[];
  importantDecisions: readonly ImportantDecisionOutcomeItem[];
  overallPerformanceSummary: string | null;
  failureOrTerminationReason?: string | null;
  generatedAt?: string | null;
}

export interface SimulationLifecycleState {
  status: SimulationLifecycleStatus;
  currentDay: number | null;
  totalDays: number;
  backendConfirmedEnded: boolean;
  lastFeedback: string | null;
  feedbackTone: 'neutral' | 'success' | 'warning' | 'error';
  finalReport: FinalSimulationReportData | null;
}

