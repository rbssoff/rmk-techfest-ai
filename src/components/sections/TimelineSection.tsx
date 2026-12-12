import type { DashboardSectionMeta, SimulationTimelineState } from '../../types/dashboard';
import { DailyTurnTimelinePanel } from '../timeline/DailyTurnTimelinePanel';
import { ResourceTrackingPanel } from '../timeline/ResourceTrackingPanel';
import { SimulationOutcomePanel } from '../timeline/SimulationOutcomePanel';
import { SimulationProgressPanel } from '../timeline/SimulationProgressPanel';
import { SectionFrame } from '../ui/SectionFrame';

interface TimelineSectionProps {
  meta: DashboardSectionMeta;
  timeline: SimulationTimelineState;
}

export function TimelineSection({ meta, timeline }: TimelineSectionProps) {
  return (
    <SectionFrame meta={meta}>
      <div className="space-y-5">
        {/* Row 1: Simulation Progress (Day 15 -> Day 0) */}
        <SimulationProgressPanel
          currentDay={timeline.currentDay}
          totalDays={timeline.totalDays}
          simulationStatus={timeline.simulationStatus}
        />

        {/* Row 2: Chronological Daily Turn Timeline */}
        <DailyTurnTimelinePanel
          currentDay={timeline.currentDay}
          totalDays={timeline.totalDays}
          simulationStatus={timeline.simulationStatus}
          days={timeline.days}
        />

        {/* Row 3: Day-by-Day Resource Tracking + Simulation Outcome */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ResourceTrackingPanel
              days={timeline.days}
              currentDay={timeline.currentDay}
              totalDays={timeline.totalDays}
              simulationStatus={timeline.simulationStatus}
            />
          </div>
          <div className="lg:col-span-5">
            <SimulationOutcomePanel
              outcome={timeline.outcome}
              simulationStatus={timeline.simulationStatus}
            />
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
