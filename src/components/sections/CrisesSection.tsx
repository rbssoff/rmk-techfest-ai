import { useState } from 'react';
import type { CrisisMonitorState, DashboardSectionMeta } from '../../types/dashboard';
import { ActiveCrisisPanel } from '../crisis-monitor/ActiveCrisisPanel';
import { CrisisHistoryPanel } from '../crisis-monitor/CrisisHistoryPanel';
import { CrisisStatisticsPanel } from '../crisis-monitor/CrisisStatisticsPanel';
import { ResourceImpactPanel } from '../crisis-monitor/ResourceImpactPanel';
import { ScenarioSupportPanel } from '../crisis-monitor/ScenarioSupportPanel';
import { SectionFrame } from '../ui/SectionFrame';

interface CrisesSectionProps {
  meta: DashboardSectionMeta;
  crisisMonitor: CrisisMonitorState;
}

export function CrisesSection({ meta, crisisMonitor }: CrisesSectionProps) {
  const [selectedCrisisId, setSelectedCrisisId] = useState<string | null>(null);

  const focusedCrisis =
    crisisMonitor.activeCrises.find((crisis) => crisis.id === selectedCrisisId) ??
    crisisMonitor.activeCrises[0] ??
    null;

  return (
    <SectionFrame meta={meta}>
      <div className="space-y-5">
        {/* Row 1: Active Crisis Panel + Resource Impact */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <ActiveCrisisPanel
            activeCrises={crisisMonitor.activeCrises}
            selectedCrisisId={focusedCrisis?.id ?? null}
            onSelectCrisis={setSelectedCrisisId}
          />
          <ResourceImpactPanel
            activeCrisis={focusedCrisis ?? crisisMonitor.history[crisisMonitor.history.length - 1] ?? null}
          />
        </div>

        {/* Row 2: Crisis Statistics */}
        <CrisisStatisticsPanel statistics={crisisMonitor.statistics} />

        {/* Row 3: Chronological Crisis History */}
        <CrisisHistoryPanel history={crisisMonitor.history} />

        {/* Row 4: 8+ Supported Backend Crisis Scenarios */}
        <ScenarioSupportPanel
          scenarios={crisisMonitor.registeredScenarios}
          expectedCapacity={crisisMonitor.expectedScenarioCapacity}
        />
      </div>
    </SectionFrame>
  );
}
