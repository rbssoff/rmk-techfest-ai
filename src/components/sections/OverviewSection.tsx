import type {
  DashboardSectionMeta,
  SimulationMetricsState,
} from '../../types/dashboard';
import { SectionFrame } from '../ui/SectionFrame';
import { LiveSimulationStatusCards } from './LiveSimulationStatusCards';

interface OverviewSectionProps {
  meta: DashboardSectionMeta;
  simulationMetrics: SimulationMetricsState;
}

export function OverviewSection({
  meta,
  simulationMetrics,
}: OverviewSectionProps) {
  return (
    <SectionFrame meta={meta} isFirst hideIntro>
      {/* Compact Illuminated Command Masthead */}
      <div className="glass-plum relative mb-5 overflow-hidden rounded-2xl border border-[#F5DB83]/44 px-5 py-4 sm:px-6">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/50 via-[#F5DB83]/92 to-[#B98DAA]/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.12),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_52%)]"
        />

        <div>
          <div className="flex items-center gap-2 text-xs">
            <span
              className="inline-block h-2 w-2 rounded-xs bg-[#F5DB83] shadow-[0_0_8px_rgba(245,219,131,0.85)]"
              aria-hidden="true"
            />
            <span className="font-[var(--font-mono)] font-medium tabular-nums text-[#F5DB83]">
              {meta.index}
            </span>
            <span aria-hidden="true" className="text-[#B98DAA]/65">
              /
            </span>
            <span className="font-semibold text-[#F4D9DC]">
              RMK TECHFEST Event Simulation
            </span>
          </div>
          <h1
            id={`${meta.id}-heading`}
            className="mt-1 font-[var(--font-display)] text-2xl font-bold tracking-[-0.01em] text-[#FAF5FF] sm:text-[2rem] sm:leading-[1.15]"
          >
            Budget Overview &amp; Live Event Status
          </h1>
        </div>
      </div>

      {/* Live Simulation Status Cards */}
      <LiveSimulationStatusCards metrics={simulationMetrics} />
    </SectionFrame>
  );
}
