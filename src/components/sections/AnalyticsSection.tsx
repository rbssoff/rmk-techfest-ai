import { useMemo } from 'react';
import type {
  CrisisMonitorState,
  DashboardSectionMeta,
  SimulationAnalyticsState,
  SimulationTimelineState,
} from '../../types/dashboard';
import {
  buildChronologicalAnalyticsSeries,
  deriveAnalyticsSummary,
} from '../../utils/analyticsCalculations';
import { AiDecisionPerformancePanel } from '../analytics/AiDecisionPerformancePanel';
import { BudgetTrajectoryPanel } from '../analytics/BudgetTrajectoryPanel';
import { CombinedResourceComparisonPanel } from '../analytics/CombinedResourceComparisonPanel';
import { ResourceTrendPanel } from '../analytics/ResourceTrendPanel';
import { SimulationSummaryPanel } from '../analytics/SimulationSummaryPanel';
import { SectionFrame } from '../ui/SectionFrame';

interface AnalyticsSectionProps {
  meta: DashboardSectionMeta;
  analytics: SimulationAnalyticsState;
  timeline?: SimulationTimelineState;
  crisisMonitor?: CrisisMonitorState;
}

export function AnalyticsSection({
  meta,
  analytics,
  timeline,
  crisisMonitor,
}: AnalyticsSectionProps) {
  const safeTotalDays = analytics.totalDays > 0 ? analytics.totalDays : 15;

  const points = useMemo(
    () => buildChronologicalAnalyticsSeries(analytics, timeline),
    [analytics, timeline]
  );

  const summary = useMemo(
    () => deriveAnalyticsSummary(analytics, timeline, crisisMonitor),
    [analytics, timeline, crisisMonitor]
  );

  return (
    <SectionFrame meta={meta}>
      <div className="space-y-5">
        {/* 1. Budget Trajectory (Day 15 -> Day 0 in INR) */}
        <BudgetTrajectoryPanel points={points} totalDays={safeTotalDays} />

        {/* 2 & 3. Crowd Hype Trend + Team Energy Trend */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ResourceTrendPanel
              metric="crowdHypePercent"
              points={points}
              totalDays={safeTotalDays}
            />
          </div>
          <div className="lg:col-span-6">
            <ResourceTrendPanel
              metric="teamEnergyPercent"
              points={points}
              totalDays={safeTotalDays}
            />
          </div>
        </div>

        {/* 4. Combined Resource Comparison (Crowd Hype vs. Team Energy) */}
        <CombinedResourceComparisonPanel points={points} totalDays={safeTotalDays} />

        {/* 5. AI Decision Performance (Expected vs. Actual Impact) */}
        <AiDecisionPerformancePanel
          decisionsMadeCount={analytics.decisionsMadeCount}
          comparisons={analytics.decisionComparisons}
        />

        {/* 6. Simulation Summary */}
        <SimulationSummaryPanel summary={summary} />
      </div>
    </SectionFrame>
  );
}
