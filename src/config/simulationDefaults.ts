import type {
  AiCommandCentreState,
  CrisisMonitorState,
  SimulationAnalyticsState,
  SimulationLifecycleState,
  SimulationMetricsState,
  SimulationTimelineState,
} from '../types/dashboard';

export const TOTAL_SIMULATION_DAYS = 15;
export const SUPPORTED_CRISIS_SCENARIO_COUNT = 8;

export const INITIAL_SIMULATION_METRICS: SimulationMetricsState = {
  budgetInr: null,
  budgetDeltaInr: null,
  crowdHypePercent: null,
  crowdHypeDelta: null,
  teamEnergyPercent: null,
  teamEnergyDelta: null,
  daysRemaining: null,
  totalDays: TOTAL_SIMULATION_DAYS,
};

export const INITIAL_AI_COMMAND_CENTRE: AiCommandCentreState = {
  agentStatus: {
    status: 'Standby',
    currentDay: null,
    totalDays: TOTAL_SIMULATION_DAYS,
    description:
      'The AI Event Manager is standing by and waiting for the simulation to start.',
  },
  currentSituation: {
    budgetInr: null,
    crowdHypePercent: null,
    teamEnergyPercent: null,
    currentCrisis: null,
    daysRemaining: null,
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
};

export const INITIAL_CRISIS_MONITOR: CrisisMonitorState = {
  activeCrises: [],
  statistics: {
    totalGenerated: null,
    resolvedCount: null,
    activeCount: null,
    pendingCount: null,
  },
  history: [],
  registeredScenarios: [],
  expectedScenarioCapacity: SUPPORTED_CRISIS_SCENARIO_COUNT,
};

export const INITIAL_SIMULATION_TIMELINE: SimulationTimelineState = {
  currentDay: null,
  totalDays: TOTAL_SIMULATION_DAYS,
  simulationStatus: 'Not Started',
  days: [],
  outcome: {
    reachedDayZero: null,
    finalBudgetInr: null,
    finalCrowdHypePercent: null,
    finalTeamEnergyPercent: null,
    overallResult: null,
  },
};

export const INITIAL_SIMULATION_ANALYTICS: SimulationAnalyticsState = {
  totalDays: TOTAL_SIMULATION_DAYS,
  series: [],
  decisionsMadeCount: null,
  decisionComparisons: [],
  summary: {
    finalBudgetInr: null,
    finalCrowdHypePercent: null,
    finalTeamEnergyPercent: null,
    totalCrisesEncountered: null,
    totalCrisesResolved: null,
    reachedDayZero: null,
    overallOutcome: null,
  },
};

export const INITIAL_SIMULATION_LIFECYCLE: SimulationLifecycleState = {
  status: 'Ready',
  currentDay: null,
  totalDays: TOTAL_SIMULATION_DAYS,
  backendConfirmedEnded: false,
  lastFeedback: null,
  feedbackTone: 'neutral',
  finalReport: null,
};
