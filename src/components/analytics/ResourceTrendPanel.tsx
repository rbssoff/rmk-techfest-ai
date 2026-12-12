import { useMemo } from 'react';
import { Flame, Zap } from 'lucide-react';
import type { AnalyticsResourcePoint } from '../../types/dashboard';
import {
  computeSeriesStats,
  formatSignedPercentDelta,
  type NumericSeriesKey,
} from '../../utils/analyticsCalculations';
import { clampPercentage } from '../../utils/formatters';
import { SimulationLineChart, type ChartSeriesConfig } from './SimulationLineChart';

interface ResourceTrendPanelProps {
  metric: 'crowdHypePercent' | 'teamEnergyPercent';
  points: readonly AnalyticsResourcePoint[];
  totalDays: number;
}

const METRIC_META: Record<
  Extract<NumericSeriesKey, 'crowdHypePercent' | 'teamEnergyPercent'>,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    label: string;
    color: string;
    accentLine: string;
    emptyTitle: string;
    emptyDescription: string;
  }
> = {
  crowdHypePercent: {
    eyebrow: 'Crowd Hype Trend',
    title: 'How Excited People Are Over Time',
    subtitle: 'Shows Crowd Hype (0%–100%) across the 15 days.',
    label: 'Crowd Hype',
    color: '#F4D9DC',
    accentLine: 'from-[#F4D9DC]/90 via-[#F5DB83]/75 to-[#B98DAA]/55',
    emptyTitle: 'No Crowd Hype chart data yet',
    emptyDescription:
      'Daily Crowd Hype percentages will appear here once the simulation runs.',
  },
  teamEnergyPercent: {
    eyebrow: 'Team Energy Trend',
    title: 'How Well the Team Is Doing Over Time',
    subtitle: 'Shows Team Energy (0%–100%) across the 15 days.',
    label: 'Team Energy',
    color: '#B98DAA',
    accentLine: 'from-[#B98DAA]/90 via-[#F5DB83]/75 to-[#F4D9DC]/55',
    emptyTitle: 'No Team Energy chart data yet',
    emptyDescription:
      'Daily Team Energy percentages will appear here once the simulation runs.',
  },
};

export function ResourceTrendPanel({
  metric,
  points,
  totalDays,
}: ResourceTrendPanelProps) {
  const meta = METRIC_META[metric];
  const stats = useMemo(() => computeSeriesStats(points, metric), [points, metric]);

  const seriesConfig = useMemo<readonly ChartSeriesConfig[]>(
    () => [
      {
        key: metric,
        label: meta.label,
        color: meta.color,
        showAreaFill: true,
        formatValue: (val) => `${Math.round(val)}%`,
        formatDelta: (delta) => formatSignedPercentDelta(delta),
      },
    ],
    [metric, meta.label, meta.color]
  );

  const latestPct = clampPercentage(stats.latest);

  return (
    <article className="glass-plum relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-colors duration-200 hover:border-[#F5DB83]/72">
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r ${meta.accentLine}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,219,131,0.11),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(244,217,220,0.08),transparent_55%)]"
      />

      <div className="relative flex flex-1 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
              {metric === 'crowdHypePercent' ? (
                <Flame aria-hidden="true" className="h-3.5 w-3.5 text-[#F4D9DC]" />
              ) : (
                <Zap aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />
              )}
              <span>{meta.eyebrow}</span>
            </div>
            <h3 className="mt-0.5 font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              {meta.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC]">{meta.subtitle}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/55 px-3 py-1.5 text-right">
              <div className="text-[11px] text-[#D8BED2]">Latest</div>
              <div className="font-[var(--font-display)] text-base font-bold tabular-nums text-[#FFF9F5]">
                {latestPct !== null ? `${latestPct}%` : '--%'}
              </div>
            </div>
            <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/55 px-3 py-1.5 text-right">
              <div className="text-[11px] text-[#D8BED2]">Net</div>
              <div className="font-[var(--font-display)] text-base font-bold tabular-nums text-[#F5DB83]">
                {formatSignedPercentDelta(stats.netChange)}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex-1">
          <SimulationLineChart
            points={points}
            totalDays={totalDays}
            series={seriesConfig}
            yAxisMode="percent"
            yAxisLabel="Percentage (%)"
            emptyTitle={meta.emptyTitle}
            emptyDescription={meta.emptyDescription}
            chartHeightClass="h-52"
          />
        </div>
      </div>
    </article>
  );
}
