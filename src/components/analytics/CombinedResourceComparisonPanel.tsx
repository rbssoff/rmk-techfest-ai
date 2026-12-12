import { useMemo, useState } from 'react';
import { GitCompareArrows } from 'lucide-react';
import type { AnalyticsResourcePoint } from '../../types/dashboard';
import { formatSignedPercentDelta } from '../../utils/analyticsCalculations';
import { clampPercentage } from '../../utils/formatters';
import { SimulationLineChart, type ChartSeriesConfig } from './SimulationLineChart';

interface CombinedResourceComparisonPanelProps {
  points: readonly AnalyticsResourcePoint[];
  totalDays: number;
}

type SeriesMode = 'Both' | 'Crowd Hype' | 'Team Energy';

const MODE_OPTIONS: readonly SeriesMode[] = ['Both', 'Crowd Hype', 'Team Energy'];

const ALL_COMPARISON_SERIES: readonly ChartSeriesConfig[] = [
  {
    key: 'crowdHypePercent',
    label: 'Crowd Hype',
    color: '#F4D9DC',
    showAreaFill: false,
    formatValue: (val) => `${Math.round(val)}%`,
    formatDelta: (delta) => formatSignedPercentDelta(delta),
  },
  {
    key: 'teamEnergyPercent',
    label: 'Team Energy',
    color: '#F5DB83',
    showAreaFill: false,
    formatValue: (val) => `${Math.round(val)}%`,
    formatDelta: (delta) => formatSignedPercentDelta(delta),
  },
];

export function CombinedResourceComparisonPanel({
  points,
  totalDays,
}: CombinedResourceComparisonPanelProps) {
  const [mode, setMode] = useState<SeriesMode>('Both');

  const visibleSeries = useMemo(() => {
    if (mode === 'Crowd Hype') {
      return [ALL_COMPARISON_SERIES[0]];
    }
    if (mode === 'Team Energy') {
      return [ALL_COMPARISON_SERIES[1]];
    }
    return ALL_COMPARISON_SERIES;
  }, [mode]);

  const latestSpread = useMemo(() => {
    const ordered = [...points].sort((a, b) => a.day - b.day); // ascending so day 0 or lowest day is first
    for (const point of ordered) {
      const hype = clampPercentage(point.crowdHypePercent);
      const energy = clampPercentage(point.teamEnergyPercent);
      if (hype !== null && energy !== null) {
        return {
          day: point.day,
          hype,
          energy,
          diff: hype - energy,
        };
      }
    }
    return null;
  }, [points]);

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-colors duration-200 hover:border-[#F5DB83]/72">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/75 via-[#F5DB83]/92 to-[#B98DAA]/75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(244,217,220,0.11),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(245,219,131,0.10),transparent_55%)]"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
              <GitCompareArrows aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Side-by-Side Comparison</span>
            </div>
            <h3 className="mt-0.5 font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Crowd Hype vs. Team Energy Together (0%–100%)
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              Compare how excited the crowd is against how well the team is holding up on the same 0%–100% chart.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <div
              role="group"
              aria-label="Choose which lines to show"
              className="flex items-center gap-1 rounded-xl border border-[#F5DB83]/25 bg-[#240D32]/55 p-1"
            >
              {MODE_OPTIONS.map((option) => {
                const isActive = mode === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMode(option)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#F5DB83]/20 text-[#F5DB83]'
                        : 'text-[#E4CEE0] hover:text-[#FFF9F5]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Legend & Latest Gap */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E4CEE0]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#F4D9DC]" />
              <span>Crowd Hype (%)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#F5DB83]" />
              <span>Team Energy (%)</span>
            </span>
          </div>

          <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83]">
            {latestSpread !== null
              ? `Day ${latestSpread.day} difference (Hype − Energy): ${
                  latestSpread.diff > 0 ? `+${latestSpread.diff}` : latestSpread.diff
                }%`
              : 'Difference: --%'}
          </span>
        </div>

        <div className="mt-3">
          <SimulationLineChart
            points={points}
            totalDays={totalDays}
            series={visibleSeries}
            yAxisMode="percent"
            yAxisLabel="Percentage (0%–100%)"
            emptyTitle="No comparison chart data yet"
            emptyDescription="Lines for Crowd Hype (%) and Team Energy (%) will appear together here once daily simulation numbers arrive."
            chartHeightClass="h-60"
          />
        </div>
      </div>
    </article>
  );
}
