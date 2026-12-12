import type {
  AnalyticsResourcePoint,
  AnalyticsSummarySnapshot,
  CrisisMonitorState,
  SimulationAnalyticsState,
  SimulationTimelineState,
} from '../types/dashboard';

export interface DerivedSeriesStats {
  count: number;
  latest: number | null;
  earliest: number | null;
  min: number | null;
  max: number | null;
  netChange: number | null;
}

export type NumericSeriesKey = 'budgetInr' | 'crowdHypePercent' | 'teamEnergyPercent';

export function buildChronologicalAnalyticsSeries(
  analytics: SimulationAnalyticsState,
  timeline?: SimulationTimelineState
): AnalyticsResourcePoint[] {
  const pointByDay = new Map<number, AnalyticsResourcePoint>();

  if (timeline?.days) {
    for (const dayRecord of timeline.days) {
      if (dayRecord.resourceSnapshot) {
        pointByDay.set(dayRecord.day, {
          day: dayRecord.day,
          budgetInr: dayRecord.resourceSnapshot.budgetInr,
          crowdHypePercent: dayRecord.resourceSnapshot.crowdHypePercent,
          teamEnergyPercent: dayRecord.resourceSnapshot.teamEnergyPercent,
        });
      }
    }
  }

  for (const point of analytics.series) {
    const existing = pointByDay.get(point.day);
    pointByDay.set(point.day, {
      day: point.day,
      budgetInr: point.budgetInr ?? existing?.budgetInr ?? null,
      crowdHypePercent: point.crowdHypePercent ?? existing?.crowdHypePercent ?? null,
      teamEnergyPercent: point.teamEnergyPercent ?? existing?.teamEnergyPercent ?? null,
      budgetDeltaReason: point.budgetDeltaReason ?? existing?.budgetDeltaReason ?? null,
      isNotableBudgetShift: point.isNotableBudgetShift ?? existing?.isNotableBudgetShift,
    });
  }

  return Array.from(pointByDay.values()).sort((a, b) => b.day - a.day);
}

export function computeSeriesStats(
  points: readonly AnalyticsResourcePoint[],
  key: NumericSeriesKey
): DerivedSeriesStats {
  const validValues = points
    .map((point) => point[key])
    .filter((value): value is number => value !== null && !Number.isNaN(value));

  if (validValues.length === 0) {
    return {
      count: 0,
      latest: null,
      earliest: null,
      min: null,
      max: null,
      netChange: null,
    };
  }

  const earliest = validValues[0];
  const latest = validValues[validValues.length - 1];
  const min = Math.min(...validValues);
  const max = Math.max(...validValues);

  return {
    count: validValues.length,
    latest,
    earliest,
    min,
    max,
    netChange: validValues.length >= 2 ? latest - earliest : null,
  };
}

export function computeDayToDayDeltaMap(
  points: readonly AnalyticsResourcePoint[],
  key: NumericSeriesKey
): Map<number, number> {
  const deltaByDay = new Map<number, number>();
  let previousValid: number | null = null;

  for (const point of points) {
    const value = point[key];
    if (value === null || Number.isNaN(value)) {
      continue;
    }
    if (previousValid !== null) {
      deltaByDay.set(point.day, value - previousValid);
    }
    previousValid = value;
  }

  return deltaByDay;
}

export function identifyNotableBudgetDays(
  points: readonly AnalyticsResourcePoint[]
): Set<number> {
  const notable = new Set<number>();
  const deltaMap = computeDayToDayDeltaMap(points, 'budgetInr');

  for (const point of points) {
    if (point.isNotableBudgetShift) {
      notable.add(point.day);
    }
  }

  const absDeltas = Array.from(deltaMap.values())
    .map((delta) => Math.abs(delta))
    .filter((absDelta) => absDelta > 0);

  if (absDeltas.length >= 2) {
    const avgAbsDelta = absDeltas.reduce((sum, val) => sum + val, 0) / absDeltas.length;
    const threshold = avgAbsDelta * 1.35;
    for (const [day, delta] of deltaMap.entries()) {
      if (Math.abs(delta) >= threshold) {
        notable.add(day);
      }
    }
  }

  return notable;
}

export function deriveAnalyticsSummary(
  analytics: SimulationAnalyticsState,
  timeline?: SimulationTimelineState,
  crisisMonitor?: CrisisMonitorState
): AnalyticsSummarySnapshot {
  const { summary } = analytics;
  const timelineOutcome = timeline?.outcome;
  const crisisStats = crisisMonitor?.statistics;

  return {
    finalBudgetInr: summary.finalBudgetInr ?? timelineOutcome?.finalBudgetInr ?? null,
    finalCrowdHypePercent:
      summary.finalCrowdHypePercent ?? timelineOutcome?.finalCrowdHypePercent ?? null,
    finalTeamEnergyPercent:
      summary.finalTeamEnergyPercent ?? timelineOutcome?.finalTeamEnergyPercent ?? null,
    totalCrisesEncountered:
      summary.totalCrisesEncountered ?? crisisStats?.totalGenerated ?? null,
    totalCrisesResolved:
      summary.totalCrisesResolved ?? crisisStats?.resolvedCount ?? null,
    totalCrisesMitigated:
      summary.totalCrisesMitigated ?? crisisStats?.mitigatedCount ?? null,
    reachedDayZero: summary.reachedDayZero ?? timelineOutcome?.reachedDayZero ?? null,
    overallOutcome: summary.overallOutcome ?? timelineOutcome?.overallResult ?? null,
  };
}

export function formatInrCompact(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);

  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function formatSignedPercentDelta(delta: number | null | undefined): string {
  if (delta === null || delta === undefined || Number.isNaN(delta)) {
    return '--%';
  }
  const rounded = Math.round(delta);
  if (rounded === 0) {
    return '0%';
  }
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}
