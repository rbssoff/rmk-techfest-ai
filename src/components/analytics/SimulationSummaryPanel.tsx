import { CheckCircle2, ClipboardCheck, Flag } from 'lucide-react';
import type { AnalyticsSummarySnapshot } from '../../types/dashboard';
import { clampPercentage, formatInrAmount } from '../../utils/formatters';
import { MascotAvatar } from '../ui/MascotAvatar';

interface SimulationSummaryPanelProps {
  summary: AnalyticsSummarySnapshot;
}

export function SimulationSummaryPanel({ summary }: SimulationSummaryPanelProps) {
  const finalHype = clampPercentage(summary.finalCrowdHypePercent);
  const finalEnergy = clampPercentage(summary.finalTeamEnergyPercent);

  const reachedDayZeroText =
    summary.reachedDayZero === true
      ? 'Yes · Reached Day 0'
      : summary.reachedDayZero === false
        ? 'No · Ended Early'
        : 'Pending Completion';

  return (
    <article className="glass-mauve relative overflow-hidden rounded-2xl border border-[#F5DB83]/44 p-5 transition-colors duration-200 hover:border-[#F5DB83]/74">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/65 via-[#F5DB83]/95 to-[#DF923F]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.14),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(223,146,63,0.10),transparent_55%)]"
      />

      <div className="relative space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <MascotAvatar size="sm" />
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
                <ClipboardCheck aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Performance Metrics Summary</span>
              </div>
              <h3 className="mt-0.5 font-[var(--font-display)] text-xl font-bold tracking-[-0.01em] text-[#FFF9F5]">
                {summary.overallOutcome ?? 'Overall Result Waiting for Simulation to End'}
              </h3>
              <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
                {summary.overallOutcome
                  ? 'Final event results based on what happened during the 15-day simulation.'
                  : 'Final money, crowd hype, team energy, crisis totals, and Day 0 completion will appear here once the simulation ends.'}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#F5DB83]/30 bg-[#240D32]/56 px-3.5 py-2 text-xs sm:self-auto">
            <Flag aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />
            <span className="text-[#D8BED2]">Reached Day 0:</span>
            <span
              className={`font-[var(--font-mono)] font-semibold ${
                summary.reachedDayZero === true
                  ? 'text-[#F5DB83]'
                  : summary.reachedDayZero === false
                    ? 'text-[#F4D9DC]'
                    : 'text-[#E4CEE0]'
              }`}
            >
              {reachedDayZeroText}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-[#F5DB83]/22 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
            <div className="text-[11px] text-[#D8BED2]">Final Budget</div>
            <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
              {formatInrAmount(summary.finalBudgetInr)}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
            <div className="text-[11px] text-[#D8BED2]">Final Crowd Hype</div>
            <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
              {finalHype !== null ? `${finalHype}%` : '--%'}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
            <div className="text-[11px] text-[#D8BED2]">Final Team Energy</div>
            <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
              {finalEnergy !== null ? `${finalEnergy}%` : '--%'}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
            <div className="text-[11px] text-[#D8BED2]">Total Crises Created</div>
            <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
              {summary.totalCrisesEncountered !== null ? summary.totalCrisesEncountered : '--'}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
            <div className="text-[11px] text-[#D8BED2]">Total Crises Solved</div>
            <div className="mt-1 flex items-center gap-1.5 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#F5DB83]">
              {summary.totalCrisesResolved !== null && (
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />
              )}
              <span>
                {summary.totalCrisesResolved !== null ? summary.totalCrisesResolved : '--'}
              </span>
            </div>
            {summary.totalCrisesMitigated !== undefined &&
              summary.totalCrisesMitigated !== null && (
                <div className="mt-1 text-[11px] text-[#D8BED2]">
                  Fully resolved only · +{summary.totalCrisesMitigated} mitigated
                </div>
              )}
          </div>
        </div>
      </div>
    </article>
  );
}
