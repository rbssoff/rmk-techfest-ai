/** @jsxRuntime classic */
import * as React from 'react';
import { useMemo } from 'react';
import { DashboardShell } from './components/layout/DashboardShell';
import { AiMonitorSection } from './components/sections/AiMonitorSection';
import { AnalyticsSection } from './components/sections/AnalyticsSection';
import { ControlsSection } from './components/sections/ControlsSection';
import { CrisesSection } from './components/sections/CrisesSection';
import { OverviewSection } from './components/sections/OverviewSection';
import { TimelineSection } from './components/sections/TimelineSection';
import { DASHBOARD_SECTIONS } from './config/navigation';
import { useBackendSimulation } from './hooks/useBackendSimulation';
import { useScrollSpy } from './hooks/useScrollSpy';
import { useNotifications } from './hooks/useNotifications';

export default function App() {
  const sectionIds = useMemo(() => DASHBOARD_SECTIONS.map((section) => section.id), []);
  const { activeSection, scrollToSection } = useScrollSpy(sectionIds, 'overview');

  const { snapshot, lifecycleController } = useBackendSimulation();
  const notifications = useNotifications(snapshot);

  const [
    overviewMeta,
    aiMonitorMeta,
    crisesMeta,
    timelineMeta,
    analyticsMeta,
    controlsMeta,
  ] = DASHBOARD_SECTIONS;

  return (
    <DashboardShell
      sections={DASHBOARD_SECTIONS}
      activeSection={activeSection}
      onSelectSection={scrollToSection}
      simulationStatus={snapshot.statusInfo}
      lifecycleController={lifecycleController}
      isMockMode={snapshot.isMockMode}
      notifications={notifications}
    >
      <OverviewSection
        meta={overviewMeta}
        simulationMetrics={snapshot.metrics}
      />
      <AiMonitorSection
        meta={aiMonitorMeta}
        commandCentre={snapshot.commandCentre}
        isMockMode={snapshot.isMockMode}
      />
      <CrisesSection meta={crisesMeta} crisisMonitor={snapshot.crisisMonitor} />
      <TimelineSection meta={timelineMeta} timeline={snapshot.timeline} />
      <AnalyticsSection
        meta={analyticsMeta}
        analytics={snapshot.analytics}
        timeline={snapshot.timeline}
        crisisMonitor={snapshot.crisisMonitor}
      />
      <ControlsSection
        meta={controlsMeta}
        initialLifecycle={snapshot.lifecycle}
        controller={lifecycleController}
        isMockMode={snapshot.isMockMode}
      />
    </DashboardShell>
  );
}