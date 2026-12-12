import {
  useSimulationLifecycle,
  type SimulationLifecycleController,
} from '../../hooks/useSimulationLifecycle';
import type { SimulationControlAdapter } from '../../services/simulationControls';
import type { DashboardSectionMeta, SimulationLifecycleState } from '../../types/dashboard';
import { FinalSimulationReportPanel } from '../controls/FinalSimulationReportPanel';
import { SimulationControlPanel } from '../controls/SimulationControlPanel';
import { SectionFrame } from '../ui/SectionFrame';

interface ControlsSectionProps {
  meta: DashboardSectionMeta;
  initialLifecycle: SimulationLifecycleState;
  controller?: SimulationLifecycleController;
  controlAdapter?: SimulationControlAdapter;
  isMockMode?: boolean;
}

export function ControlsSection({
  meta,
  initialLifecycle,
  controller,
  controlAdapter,
  isMockMode = false,
}: ControlsSectionProps) {
  const internalController = useSimulationLifecycle(initialLifecycle, controlAdapter);
  const activeController = controller ?? internalController;

  const {
    lifecycle,
    pendingAction,
    confirmingReset,
    availability,
    requestStart,
    requestPause,
    requestResume,
    requestResetConfirmation,
    cancelResetConfirmation,
    confirmReset,
  } = activeController;

  return (
    <SectionFrame meta={meta}>
      <div className="space-y-5">
        <SimulationControlPanel
          lifecycle={lifecycle}
          availability={availability}
          pendingAction={pendingAction}
          confirmingReset={confirmingReset}
          isMockMode={isMockMode}
          onStart={requestStart}
          onPause={requestPause}
          onResume={requestResume}
          onRequestReset={requestResetConfirmation}
          onConfirmReset={confirmReset}
          onCancelReset={cancelResetConfirmation}
        />

        <FinalSimulationReportPanel lifecycle={lifecycle} isMockMode={isMockMode} />
      </div>
    </SectionFrame>
  );
}
