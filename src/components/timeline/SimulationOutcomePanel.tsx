import { Award, Flag } from 'lucide-react';
import type { SimulationOutcomeSummary, SimulationRunStatus } from '../../types/dashboard';
import { clampPercentage, formatInrAmount } from '../../utils/formatters';
import { MascotAvatar } from '../ui/MascotAvatar';

interface SimulationOutcomePanelProps {
  outcome: SimulationOutcomeSummary;
  simulationStatus: SimulationRunStatus;
}

export function SimulationOutcomePanel({
  outcome,
  simulationStatus,
}: SimulationOutcomePanelProps) {
  const finalHype = clampPercentage(outcome.finalCrowdHypePercent);
  const finalEnergy = clampPercentage(outcome.finalTeamEnergyPercent);

  const reachedDayZeroLabel =
    outcome.reachedDayZero === true
      ? 'Yes · Reached Day 0'
      : outcome.reachedDayZero === false
        ? 'No · Ended Before Day 0'
        : 'Pending Completion';

  return (
    <article className="glass-mauve relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#F5DB83]/44 p-5 transition-colors duration-200 hover:border-[#F5DB83]/74">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/65 via-[#F5DB83]/95 to-[#DF923F]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.14),transparent_52%),radial-gradient(circle_at_bottom_right,rgba(223,146,63,0.10),transparent_55%)]"
      />

      <div className="relative flex flex-1 flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
                <Award aria-hidden="true" className="h-4 w-4" />
                <span>Final Outcome</span>
              </div>
              <h3 className="mt-1 font-[var(--font-display)] text-xl font-bold tracking-[-0.01em] text-[#FFF9F5]">
                {outcome.overallResult ?? 'Waiting for Simulation to Finish'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC]">
                {outcome.overallResult
                  ? `Final event standing (${simulationStatus}).`
                  : 'Final numbers and the overall event result will appear here once the 15-day simulation ends.'}
              </p>
            </div>

            <MascotAvatar size="sm" />
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#F5DB83]/28 bg-[#240D32]/56 px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#D8BED2]">
              <Flag aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />
              <span>Reached Event Day (Day 0)</span>
            </span>
            <span
              className={`font-[var(--font-mono)] font-semibold ${
                outcome.reachedDayZero === true
                  ? 'text-[#F5DB83]'
                  : outcome.reachedDayZero === false
                    ? 'text-[#F4D9DC]'
                    : 'text-[#E4CEE0]'
              }`}
            >
              {reachedDayZeroLabel}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 border-t border-[#F5DB83]/20 pt-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/52 p-3">
            <div className="text-[11px] text-[#D8BED2]">Final Budget</div>
            <div className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[#FFF9F5]">
              {formatInrAmount(outcome.finalBudgetInr)}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/52 p-3">
            <div className="text-[11px] text-[#D8BED2]">Final Crowd Hype</div>
            <div className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[#FFF9F5]">
              {finalHype !== null ? `${finalHype}%` : '--%'}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/52 p-3">
            <div className="text-[11px] text-[#D8BED2]">Final Team Energy</div>
            <div className="mt-1 font-[var(--font-display)] text-lg font-bold tabular-nums text-[#FFF9F5]">
              {finalEnergy !== null ? `${finalEnergy}%` : '--%'}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
