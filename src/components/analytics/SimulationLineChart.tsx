import { useId, useMemo, useState } from 'react';
import type { AnalyticsResourcePoint } from '../../types/dashboard';
import {
  computeDayToDayDeltaMap,
  formatInrCompact,
  type NumericSeriesKey,
} from '../../utils/analyticsCalculations';
import { MascotMiniMark } from '../ui/MascotAvatar';

export interface ChartSeriesConfig {
  key: NumericSeriesKey;
  label: string;
  color: string;
  showAreaFill?: boolean;
  formatValue: (value: number) => string;
  formatDelta?: (delta: number) => string;
}

interface SimulationLineChartProps {
  points: readonly AnalyticsResourcePoint[];
  totalDays: number;
  series: readonly ChartSeriesConfig[];
  yAxisMode: 'inr' | 'percent';
  yAxisLabel: string;
  notableDays?: ReadonlySet<number>;
  emptyTitle: string;
  emptyDescription: string;
  chartHeightClass?: string;
}

const SVG_WIDTH = 640;
const SVG_HEIGHT = 240;
const PADDING = { top: 20, right: 20, bottom: 34, left: 60 };
const PLOT_WIDTH = SVG_WIDTH - PADDING.left - PADDING.right;
const PLOT_HEIGHT = SVG_HEIGHT - PADDING.top - PADDING.bottom;

function computeInrDomain(values: number[]): { min: number; max: number; ticks: number[] } {
  if (values.length === 0) {
    return { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] };
  }
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);

  let min = rawMin;
  let max = rawMax;

  if (min === max) {
    const pad = Math.max(1000, Math.abs(min) * 0.15);
    min = Math.max(0, min - pad);
    max = max + pad;
  } else {
    const span = max - min;
    min = min >= 0 ? Math.max(0, min - span * 0.14) : min - span * 0.14;
    max = max + span * 0.14;
  }

  const ticks = Array.from({ length: 5 }, (_, idx) => min + ((max - min) * idx) / 4);
  return { min, max, ticks };
}

export function SimulationLineChart({
  points,
  totalDays,
  series,
  yAxisMode,
  yAxisLabel,
  notableDays,
  emptyTitle,
  emptyDescription,
  chartHeightClass = 'h-60',
}: SimulationLineChartProps) {
  const uid = useId().replace(/:/g, '');
  const safeTotal = totalDays > 0 ? totalDays : 15;
  const [activeDay, setActiveDay] = useState<number | null>(null);

  const orderedPoints = useMemo(() => {
    const byDay = new Map<number, AnalyticsResourcePoint>();
    for (const point of points) {
      if (point.day >= 0 && point.day <= safeTotal) {
        byDay.set(point.day, point);
      }
    }
    return Array.from(byDay.values()).sort((a, b) => b.day - a.day);
  }, [points, safeTotal]);

  const seriesDeltaMaps = useMemo(() => {
    const maps = new Map<NumericSeriesKey, Map<number, number>>();
    for (const s of series) {
      maps.set(s.key, computeDayToDayDeltaMap(orderedPoints, s.key));
    }
    return maps;
  }, [orderedPoints, series]);

  const hasAnyData = useMemo(
    () =>
      orderedPoints.some((point) =>
        series.some((s) => point[s.key] !== null && !Number.isNaN(point[s.key]))
      ),
    [orderedPoints, series]
  );

  const yDomain = useMemo(() => {
    if (yAxisMode === 'percent') {
      return { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] };
    }
    const allValues: number[] = [];
    for (const point of orderedPoints) {
      for (const s of series) {
        const val = point[s.key];
        if (val !== null && !Number.isNaN(val)) {
          allValues.push(val);
        }
      }
    }
    return computeInrDomain(allValues);
  }, [orderedPoints, series, yAxisMode]);

  const getX = (day: number) => PADDING.left + ((safeTotal - day) / safeTotal) * PLOT_WIDTH;
  const getY = (value: number) => {
    const ratio = (value - yDomain.min) / (yDomain.max - yDomain.min || 1);
    const clampedRatio = Math.max(0, Math.min(1, ratio));
    return PADDING.top + PLOT_HEIGHT - clampedRatio * PLOT_HEIGHT;
  };

  const xAxisDays = useMemo(() => {
    const ticks: number[] = [];
    const step = safeTotal >= 12 ? 3 : 2;
    for (let d = safeTotal; d >= 0; d -= step) {
      ticks.push(d);
    }
    if (ticks[ticks.length - 1] !== 0) {
      ticks.push(0);
    }
    return ticks;
  }, [safeTotal]);

  const activePoint = useMemo(() => {
    if (activeDay === null) {
      return null;
    }
    return orderedPoints.find((point) => point.day === activeDay) ?? null;
  }, [activeDay, orderedPoints]);

  if (!hasAnyData) {
    return (
      <div
        className={`relative flex ${chartHeightClass} flex-col items-center justify-center overflow-hidden rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/50 px-5 py-6 text-center`}
      >
        {/* Quiet grid silhouette without fabricated curves */}
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {yDomain.ticks.map((tick) => (
            <line
              key={tick}
              x1={PADDING.left}
              y1={getY(tick)}
              x2={SVG_WIDTH - PADDING.right}
              y2={getY(tick)}
              stroke="#B98DAA"
              strokeOpacity="0.28"
              strokeDasharray="4 5"
              strokeWidth="1"
            />
          ))}
        </svg>

        <div className="relative flex max-w-md flex-col items-center gap-2">
          <MascotMiniMark className="h-7 w-7" />
          <p className="text-sm font-semibold text-[#F5DB83]">{emptyTitle}</p>
          <p className="text-xs leading-relaxed text-[#E4CEE0]">{emptyDescription}</p>
        </div>
      </div>
    );
  }

  const activeDayX = activeDay !== null ? getX(activeDay) : null;
  const tooltipOnLeft = activeDay !== null ? activeDay <= Math.floor(safeTotal / 2) : false;

  return (
    <div
      className="relative rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/52 p-3 sm:p-4"
      onMouseLeave={() => setActiveDay(null)}
    >
      <div className="mb-1.5 flex items-center justify-between px-1 text-[11px] text-[#D8BED2]">
        <span>Unit: {yAxisLabel}</span>
        <span className="font-[var(--font-mono)] tabular-nums">
          Day {safeTotal} → Day 0
        </span>
      </div>

      <div className={`relative w-full ${chartHeightClass}`}>
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-full w-full overflow-visible"
          role="img"
          aria-label={`Line chart showing ${series.map((s) => s.label).join(' and ')} from Day ${safeTotal} to Day 0`}
        >
          <defs>
            <filter id={`glow-${uid}`} x="-20%" y="-30%" width="140%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {series.map((s) => (
              <linearGradient
                key={s.key}
                id={`area-${uid}-${s.key}`}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
              </linearGradient>
            ))}
          </defs>

          {/* Horizontal Y-Axis Gridlines + Tick Labels */}
          {yDomain.ticks.map((tick) => {
            const y = getY(tick);
            const label =
              yAxisMode === 'percent' ? `${Math.round(tick)}%` : formatInrCompact(tick);
            return (
              <g key={tick}>
                <line
                  x1={PADDING.left}
                  y1={y}
                  x2={SVG_WIDTH - PADDING.right}
                  y2={y}
                  stroke="#B98DAA"
                  strokeOpacity="0.22"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
                <text
                  x={PADDING.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="#D8BED2"
                  fontSize="10.5"
                  className="font-[var(--font-mono)] tabular-nums"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line
            x1={PADDING.left}
            y1={PADDING.top}
            x2={PADDING.left}
            y2={PADDING.top + PLOT_HEIGHT}
            stroke="#F5DB83"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          <line
            x1={PADDING.left}
            y1={PADDING.top + PLOT_HEIGHT}
            x2={SVG_WIDTH - PADDING.right}
            y2={PADDING.top + PLOT_HEIGHT}
            stroke="#F5DB83"
            strokeOpacity="0.32"
            strokeWidth="1"
          />

          {/* X-Axis Day Ticks */}
          {xAxisDays.map((dayNum) => {
            const x = getX(dayNum);
            return (
              <g key={dayNum}>
                <line
                  x1={x}
                  y1={PADDING.top + PLOT_HEIGHT}
                  x2={x}
                  y2={PADDING.top + PLOT_HEIGHT + 4}
                  stroke="#F5DB83"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={PADDING.top + PLOT_HEIGHT + 18}
                  textAnchor="middle"
                  fill="#E4CEE0"
                  fontSize="10.5"
                  className="font-[var(--font-mono)] tabular-nums"
                >
                  D{dayNum}
                </text>
              </g>
            );
          })}

          {/* Hover Crosshair */}
          {activeDayX !== null && (
            <line
              x1={activeDayX}
              y1={PADDING.top}
              x2={activeDayX}
              y2={PADDING.top + PLOT_HEIGHT}
              stroke="#F5DB83"
              strokeOpacity="0.55"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
          )}

          {/* Series Areas, Paths, and Data Points */}
          {series.map((s) => {
            const coords = orderedPoints
              .map((point) => {
                const raw = point[s.key];
                if (raw === null || Number.isNaN(raw)) {
                  return null;
                }
                const clampedVal =
                  yAxisMode === 'percent' ? Math.max(0, Math.min(100, raw)) : raw;
                return {
                  day: point.day,
                  raw,
                  x: getX(point.day),
                  y: getY(clampedVal),
                };
              })
              .filter(
                (item): item is { day: number; raw: number; x: number; y: number } =>
                  item !== null
              );

            if (coords.length === 0) {
              return null;
            }

            const linePath = coords
              .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
              .join(' ');

            const areaPath =
              coords.length >= 2
                ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
                    PADDING.top + PLOT_HEIGHT
                  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(
                    PADDING.top + PLOT_HEIGHT
                  ).toFixed(1)} Z`
                : '';

            return (
              <g key={s.key}>
                {s.showAreaFill && areaPath && (
                  <path d={areaPath} fill={`url(#area-${uid}-${s.key})`} />
                )}

                {coords.length >= 2 && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={`url(#glow-${uid})`}
                  />
                )}

                {coords.map((c) => {
                  const isActive = activeDay === c.day;
                  const isNotable = Boolean(notableDays?.has(c.day));
                  return (
                    <g key={`${s.key}-${c.day}`}>
                      {isNotable && (
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={isActive ? 9 : 7}
                          fill={s.color}
                          fillOpacity="0.18"
                          stroke="#DF923F"
                          strokeWidth="1.2"
                        />
                      )}
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={isActive ? 5 : isNotable ? 4.2 : 3.2}
                        fill={isNotable ? '#DF923F' : s.color}
                        stroke="#240D32"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Interactive Hit Targets for each Recorded Day */}
          {orderedPoints.map((point) => {
            const x = getX(point.day);
            const colWidth = Math.max(22, PLOT_WIDTH / (safeTotal + 1));
            return (
              <rect
                key={`hit-${point.day}`}
                x={x - colWidth / 2}
                y={PADDING.top}
                width={colWidth}
                height={PLOT_HEIGHT}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`Inspect Day ${point.day} telemetry`}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setActiveDay(point.day)}
                onFocus={() => setActiveDay(point.day)}
                onBlur={() => setActiveDay((prev) => (prev === point.day ? null : prev))}
              />
            );
          })}
        </svg>

        {/* Floating Interactive Glass Tooltip */}
        {activePoint && (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-none absolute top-2 z-10 w-56 rounded-xl border border-[#F5DB83]/55 bg-[#240D32]/92 p-3 text-xs shadow-[0_12px_30px_rgba(17,5,27,0.65)] backdrop-blur-md ${
              tooltipOnLeft ? 'left-16' : 'right-4'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#F5DB83]/20 pb-1.5">
              <span className="font-[var(--font-display)] text-sm font-bold text-[#FFF9F5]">
                Day {activePoint.day}
              </span>
              {notableDays?.has(activePoint.day) && (
                <span className="font-[var(--font-mono)] text-[10px] font-semibold text-[#DF923F]">
                  Notable Shift
                </span>
              )}
            </div>

            <div className="mt-2 space-y-1.5">
              {series.map((s) => {
                const value = activePoint[s.key];
                const delta = seriesDeltaMaps.get(s.key)?.get(activePoint.day);
                return (
                  <div key={s.key} className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#E4CEE0]">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span>{s.label}</span>
                    </span>
                    <span className="text-right font-[var(--font-mono)] tabular-nums text-[#FFF9F5]">
                      {value !== null && !Number.isNaN(value) ? s.formatValue(value) : '--'}
                      {delta !== undefined && s.formatDelta && (
                        <span className="ml-1 text-[10px] text-[#F5DB83]">
                          ({s.formatDelta(delta)})
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>

            {activePoint.budgetDeltaReason && (
              <p className="mt-2 border-t border-[#F5DB83]/18 pt-1.5 text-[11px] leading-snug text-[#F4D9DC]">
                {activePoint.budgetDeltaReason}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
