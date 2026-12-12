import type {
  CrisisRecord,
  CrisisResolutionStatus,
  CrisisScenarioDescriptor,
  CrisisStatisticsSummary,
} from '../types/dashboard';

/**
 * Single source of truth for crisis status counting. Every panel (Crisis Generator,
 * Crisis Management, Active Crisis, Final Report) derives its numbers from the crisis
 * records through these helpers, so they cannot disagree with each other.
 *
 *  - Active    : the crisis is still unresolved (still happening).
 *  - Mitigated : the AI contained the crisis but residual damage remains.
 *  - Resolved  : the crisis is fully handled.
 */
export function isActiveCrisis(status: CrisisResolutionStatus): boolean {
  return status === 'Active' || status === 'Escalated';
}

export interface CrisisStatusCounts {
  total: number;
  resolved: number;
  mitigated: number;
  active: number;
  pending: number;
}

export function countCrisisStatuses(records: readonly CrisisRecord[]): CrisisStatusCounts {
  const counts: CrisisStatusCounts = {
    total: records.length,
    resolved: 0,
    mitigated: 0,
    active: 0,
    pending: 0,
  };
  for (const record of records) {
    if (record.status === 'Resolved') counts.resolved += 1;
    else if (record.status === 'Mitigated') counts.mitigated += 1;
    else if (record.status === 'Pending') counts.pending += 1;
    else if (isActiveCrisis(record.status)) counts.active += 1;
  }
  return counts;
}

export function deriveCrisisStatistics(
  records: readonly CrisisRecord[]
): CrisisStatisticsSummary {
  const counts = countCrisisStatuses(records);
  return {
    totalGenerated: counts.total,
    resolvedCount: counts.resolved,
    mitigatedCount: counts.mitigated,
    activeCount: counts.active,
    pendingCount: counts.pending,
  };
}

export function selectActiveCrises(records: readonly CrisisRecord[]): CrisisRecord[] {
  return records.filter((record) => isActiveCrisis(record.status));
}

/**
 * Crisis Generator descriptor status mirrors the latest crisis record generated for
 * that scenario code; scenarios that have not fired stay on their initial status.
 */
export function deriveScenarioDescriptors(
  baseline: readonly CrisisScenarioDescriptor[],
  records: readonly CrisisRecord[]
): CrisisScenarioDescriptor[] {
  const latestByCode = new Map<string, CrisisRecord>();
  for (const record of records) {
    if (record.scenarioCode) {
      latestByCode.set(record.scenarioCode, record);
    }
  }
  return baseline.map((scenario) => {
    const latest = scenario.code ? latestByCode.get(scenario.code) : undefined;
    return latest ? { ...scenario, status: latest.status } : { ...scenario };
  });
}
