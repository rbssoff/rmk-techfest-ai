import { useMemo } from 'react';
import { IndianRupee } from 'lucide-react';
import type { AnalyticsResourcePoint } from '../../types/dashboard';
import {
  computeDayToDayDeltaMap,
  computeSeriesStats,
  identifyNotableBudgetDays,
} from '../../utils/analyticsCalculations';
import { formatInrAmount, formatInrDelta } from '../../utils/formatters';
import { SimulationLineChart, type ChartSeriesConfig } from './SimulationLineChart';

interface BudgetTrajectoryPanelProps {
  points: readonly AnalyticsResourcePoint[];
  totalDays: number;
}

const BUDGET_SERIES: readonly ChartSeriesConfig[] = [
  {
    key: 'budgetInr',
    label: 'Budget (₹)',
    color: '#F5DB83',
    showAreaFill: true,
    formatValue: (val) => formatInrAmount(val),
    formatDelta: (delta) => formatInrDelta(delta),
  },
];

export function BudgetTrajectoryPanel({ points, totalDays }: BudgetTrajectoryPanelProps) {
  const stats = useMemo(() => computeSeriesStats(points, 'budgetInr'), [points]);
  const notableDays = useMemo(() => identifyNotableBudgetDays(points), [points]);
  const deltaMap = useMemo(() => computeDayToDayDeltaMap(points, 'budgetInr'), [points]);

  const notableEvents = useMemo(
    () =>
      points
        .filter((point) => notableDays.has(point.day) && point.budgetInr !== null)
        .map((point) => ({
          day: point.day,
          budgetInr: point.budgetInr as number,
          delta: deltaMap.get(point.day) ?? null,
          reason: point.budgetDeltaReason ?? null,
        })),
    [points, notableDays, deltaMap]
  );

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/44 p-5 transition-colors duration-200 hover:border-[#F5DB83]/74">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/60 via-[#F5DB83]/95 to-[#DF923F]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.13),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(223,146,63,0.09),transparent_55%)]"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
              <IndianRupee aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Money Over Time</span>
            </div>
            <h3 className="mt-0.5 font-[var(--font-display)] text-[1.2rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              How Budget Changed From Day {totalDays} to Day 0
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              Tracks available money (in Indian Rupees ₹) each day, with major increases or drops highlighted.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:shrink-0">
            <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/55 px-3 py-2">
              <div className="text-[11px] text-[#D8BED2]">Latest</div>
              <div className="mt-0.5 font-[var(--font-display)] text-sm font-bold tabular-nums text-[#FFF9F5] sm:text-base">
                {formatInrAmount(stats.latest)}
              </div>
            </div>
            <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/55 px-3 py-2">
              <div className="text-[11px] text-[#D8BED2]">Highest</div>
              <div className="mt-0.5 font-[var(--font-display)] text-sm font-bold tabular-nums text-[#FFF9F5] sm:text-base">
                {formatInrAmount(stats.max)}
              </div>
            </div>
            <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/55 px-3 py-2">
              <div className="text-[11px] text-[#D8BED2]">Total Change</div>
              <div
                className={`mt-0.5 font-[var(--font-display)] text-sm font-bold tabular-nums sm:text-base ${
                  stats.netChange === null
                    ? 'text-[#D8BED2]'
                    : stats.netChange >= 0
                      ? 'text-[#F5DB83]'
                      : 'text-[#F4D9DC]'
                }`}
              >
                {formatInrDelta(stats.netChange)}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <SimulationLineChart
            points={points}
            totalDays={totalDays}
            series={BUDGET_SERIES}
            yAxisMode="inr"
            yAxisLabel="Indian Rupees (₹)"
            notableDays={notableDays}
            emptyTitle="No budget chart data yet"
            emptyDescription="Daily budget figures (₹) and major changes will appear here once the simulation starts running."
            chartHeightClass="h-64"
          />
        </div>

        {notableEvents.length > 0 && (
          <div className="mt-4 border-t border-[#F5DB83]/20 pt-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#DF923F]">
                Big Money Changes
              </span>
              <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#D8BED2]">
                {notableEvents.length}{' '}
                {notableEvents.length === 1 ? 'key day' : 'key days'}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {notableEvents.map((item) => (
                <div
                  key={item.day}
                  className="rounded-xl border border-[#DF923F]/35 bg-[#240D32]/52 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[var(--font-mono)] font-semibold text-[#F5DB83]">
                      Day {item.day}
                    </span>
                    <span className="font-[var(--font-mono)] tabular-nums text-[#FFF9F5]">
                      {item.delta !== null
                        ? formatInrDelta(item.delta)
                        : formatInrAmount(item.budgetInr)}
                    </span>
                  </div>
                  {item.reason && (
                    <p className="mt-1 text-[11px] leading-snug text-[#E4CEE0]">
                      {item.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
