import { useMemo } from 'react';
import type { SimulationDayRecord, SimulationRunStatus } from '../../types/dashboard';
import { clampPercentage, formatInrAmount } from '../../utils/formatters';
import { MascotMiniMark } from '../ui/MascotAvatar';

interface ResourceTrackingPanelProps {
  days: readonly SimulationDayRecord[];
  currentDay: number | null;
  totalDays: number;
  simulationStatus: SimulationRunStatus;
}

function getDayStateLabel(
  day: number,
  currentDay: number | null,
  simulationStatus: SimulationRunStatus
): string {
  if (currentDay === null) {
    return 'Upcoming';
  }
  if (day > currentDay || (simulationStatus === 'Completed' && day === 0)) {
    return 'Completed';
  }
  if (day === currentDay) {
    return 'Current';
  }
  return 'Upcoming';
}

export function ResourceTrackingPanel({
  days,
  currentDay,
  totalDays,
  simulationStatus,
}: ResourceTrackingPanelProps) {
  const safeTotal = totalDays > 0 ? totalDays : 15;

  const populatedRows = useMemo(() => {
    const byDay = new Map<number, SimulationDayRecord>();
    for (const entry of days) {
      if (entry.resourceSnapshot !== null) {
        byDay.set(entry.day, entry);
      }
    }

    const ordered: SimulationDayRecord[] = [];
    for (let day = safeTotal; day >= 0; day -= 1) {
      const record = byDay.get(day);
      if (record) {
        ordered.push(record);
      }
    }
    return ordered;
  }, [days, safeTotal]);

  const latestSnapshot =
    populatedRows.length > 0
      ? populatedRows[populatedRows.length - 1].resourceSnapshot
      : null;

  const latestHype = clampPercentage(latestSnapshot?.crowdHypePercent ?? null);
  const latestEnergy = clampPercentage(latestSnapshot?.teamEnergyPercent ?? null);

  return (
    <article className="glass-plum relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-colors duration-200 hover:border-[#F5DB83]/72">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F5DB83]/85 via-[#F4D9DC]/75 to-[#B98DAA]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,219,131,0.11),transparent_52%),radial-gradient(circle_at_bottom_left,rgba(244,217,220,0.08),transparent_55%)]"
      />

      <div className="relative flex flex-1 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Daily Budget, Crowd Hype &amp; Team Energy
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              How available money, crowd excitement, and team stamina changed at the end of each day.
            </p>
          </div>
          <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83]">
            {populatedRows.length}/{safeTotal + 1} days recorded
          </span>
        </div>

        {/* Summary strip of tracked dimensions */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-[#F5DB83]/18 pt-4">
          <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/50 p-3">
            <div className="text-[11px] text-[#D8BED2]">Latest Budget</div>
            <div className="mt-1 font-[var(--font-display)] text-base font-bold tabular-nums text-[#FFF9F5] sm:text-lg">
              {formatInrAmount(latestSnapshot?.budgetInr ?? null)}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/50 p-3">
            <div className="text-[11px] text-[#D8BED2]">Crowd Hype</div>
            <div className="mt-1 font-[var(--font-display)] text-base font-bold tabular-nums text-[#FFF9F5] sm:text-lg">
              {latestHype !== null ? `${latestHype}%` : '--%'}
            </div>
          </div>

          <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/50 p-3">
            <div className="text-[11px] text-[#D8BED2]">Team Energy</div>
            <div className="mt-1 font-[var(--font-display)] text-base font-bold tabular-nums text-[#FFF9F5] sm:text-lg">
              {latestEnergy !== null ? `${latestEnergy}%` : '--%'}
            </div>
          </div>
        </div>

        {populatedRows.length === 0 ? (
          <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-2.5 rounded-xl border border-[#F5DB83]/20 bg-[#240D32]/46 px-4 py-6 text-center sm:flex-row sm:text-left">
            <MascotMiniMark className="h-7 w-7 shrink-0" />
            <div className="text-xs leading-relaxed text-[#E4CEE0]">
              <span className="font-semibold text-[#F5DB83]">
                No daily numbers recorded yet.
              </span>{' '}
              End-of-day totals for Budget (₹), Crowd Hype (%), and Team Energy (%) will appear here after each simulation day finishes.
            </div>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto border-t border-[#F5DB83]/20 pt-2">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#F5DB83]/18 text-[11px] font-medium text-[#D8BED2]">
                  <th className="py-2 pr-3 font-medium whitespace-nowrap">Day</th>
                  <th className="py-2 pr-3 font-medium">State</th>
                  <th className="py-2 pr-3 text-right font-medium whitespace-nowrap">Budget (₹)</th>
                  <th className="py-2 pr-3 text-right font-medium whitespace-nowrap">Crowd Hype</th>
                  <th className="py-2 text-right font-medium whitespace-nowrap">Team Energy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5DB83]/14">
                {populatedRows.map((row) => {
                  const snapshot = row.resourceSnapshot;
                  const hype = clampPercentage(snapshot?.crowdHypePercent ?? null);
                  const energy = clampPercentage(snapshot?.teamEnergyPercent ?? null);
                  const stateLabel = getDayStateLabel(row.day, currentDay, simulationStatus);

                  return (
                    <tr key={row.day}>
                      <td className="py-2 pr-3 font-[var(--font-mono)] font-semibold tabular-nums text-[#F5DB83] whitespace-nowrap">
                        Day {row.day}
                      </td>
                      <td className="py-2 pr-3 text-[#E4CEE0] whitespace-nowrap">{stateLabel}</td>
                      <td className="py-2 pr-3 text-right font-[var(--font-mono)] font-medium tabular-nums text-[#FFF9F5] whitespace-nowrap">
                        {formatInrAmount(snapshot?.budgetInr ?? null)}
                      </td>
                      <td className="py-2 pr-3 text-right font-[var(--font-mono)] tabular-nums text-[#F4D9DC] whitespace-nowrap">
                        {hype !== null ? `${hype}%` : '--%'}
                      </td>
                      <td className="py-2 text-right font-[var(--font-mono)] tabular-nums text-[#FFF9F5] whitespace-nowrap">
                        {energy !== null ? `${energy}%` : '--%'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </article>
  );
}
