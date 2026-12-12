import { AlertTriangle, BrainCircuit, CheckCircle2, CirclePause } from 'lucide-react';
import type { AgentStatusKind, AgentStatusSnapshot } from '../../types/dashboard';
import { MascotAvatar } from '../ui/MascotAvatar';

interface AgentStatusPanelProps {
  agentStatus: AgentStatusSnapshot;
  isMockMode?: boolean;
}

const AGENT_STATUS_STATES: readonly AgentStatusKind[] = [
  'Standby',
  'Thinking',
  'Decision Made',
  'Error',
];

function StatusIcon({ status }: { status: AgentStatusKind }) {
  switch (status) {
    case 'Thinking':
      return <BrainCircuit aria-hidden="true" className="h-4 w-4 text-[#F4D9DC]" />;
    case 'Decision Made':
      return <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />;
    case 'Error':
      return <AlertTriangle aria-hidden="true" className="h-4 w-4 text-[#F4D9DC]" />;
    case 'Standby':
    default:
      return <CirclePause aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />;
  }
}

export function AgentStatusPanel({
  agentStatus,
  isMockMode = false,
}: AgentStatusPanelProps) {
  const totalDays = agentStatus.totalDays > 0 ? agentStatus.totalDays : 15;
  const dayLabel =
    agentStatus.currentDay !== null
      ? `Day ${agentStatus.currentDay} of ${totalDays}`
      : `Day -- / ${totalDays}`;

  return (
    <article className="glass-mauve group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5DB83]/72 lg:col-span-5">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/65 via-[#F5DB83]/92 to-[#B98DAA]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.13),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.10),transparent_55%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
            What Is the AI Doing?
          </h3>
          <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
            {isMockMode ? 'DEMO / MOCK DATA · Sample Agent' : 'AI Event Manager'}
          </span>
        </div>

        {/* Mascot + Status + Current Day */}
        <div className="mt-4 flex items-start gap-4 border-t border-[#F5DB83]/22 pt-4">
          <MascotAvatar size="md" />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5DB83]">
                <StatusIcon status={agentStatus.status} />
                <span>{agentStatus.status}</span>
              </div>

              <span className="font-[var(--font-mono)] text-xs font-medium tabular-nums text-[#FFF9F5]">
                {dayLabel}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
              {agentStatus.description}
            </p>
          </div>
        </div>
      </div>

      {/* Four-state lifecycle indicator */}
      <div className="relative mt-5 border-t border-[#F5DB83]/22 pt-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px] text-[#E4CEE0]">
          <span>Current AI Stage</span>
          <span className="font-[var(--font-mono)] text-[#F5DB83]">
            {isMockMode ? 'DEMO / MOCK DATA' : 'View only'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {AGENT_STATUS_STATES.map((stateName) => {
            const isActive = agentStatus.status === stateName;
            return (
              <div
                key={stateName}
                className={`rounded-lg border px-2 py-1.5 text-center text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                  isActive
                    ? 'border-[#F5DB83]/60 bg-[#F5DB83]/18 text-[#F5DB83]'
                    : 'border-[#F5DB83]/16 bg-[#240D32]/45 text-[#D8BED2]'
                }`}
              >
                {stateName}
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}
