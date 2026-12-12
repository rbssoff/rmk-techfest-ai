import type { AiCommandCentreState, DashboardSectionMeta } from '../../types/dashboard';
import { AgentStatusPanel } from '../ai-monitor/AgentStatusPanel';
import { AiDecisionPanel } from '../ai-monitor/AiDecisionPanel';
import { CurrentSituationPanel } from '../ai-monitor/CurrentSituationPanel';
import { DecisionHistoryPanel } from '../ai-monitor/DecisionHistoryPanel';
import { ExpectedImpactPanel } from '../ai-monitor/ExpectedImpactPanel';
import { SectionFrame } from '../ui/SectionFrame';

interface AiMonitorSectionProps {
  meta: DashboardSectionMeta;
  commandCentre: AiCommandCentreState;
  isMockMode?: boolean;
}

export function AiMonitorSection({
  meta,
  commandCentre,
  isMockMode = false,
}: AiMonitorSectionProps) {
  return (
    <SectionFrame meta={meta}>
      <div className="space-y-5">
        {/* Row 1: Agent Status + Current Situation Inputs */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <AgentStatusPanel agentStatus={commandCentre.agentStatus} isMockMode={isMockMode} />
          <CurrentSituationPanel
            situation={commandCentre.currentSituation}
            totalDays={commandCentre.agentStatus.totalDays}
          />
        </div>

        {/* Row 2: Prominent AI Decision + Expected Impact */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          <AiDecisionPanel decision={commandCentre.aiDecision} isMockMode={isMockMode} />
          <ExpectedImpactPanel impact={commandCentre.expectedImpact} />
        </div>

        {/* Row 3: Compact Chronological Decision History */}
        <DecisionHistoryPanel history={commandCentre.decisionHistory} />
      </div>
    </SectionFrame>
  );
}
