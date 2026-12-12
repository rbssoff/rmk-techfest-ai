import { CheckCircle2, CirclePause, PlayCircle, StopCircle } from 'lucide-react';
import type { SimulationRunStatus } from '../../types/dashboard';

interface SimulationProgressPanelProps {
  currentDay: number | null;
  totalDays: number;
  simulationStatus: SimulationRunStatus;
}

function StatusIcon({ status }: { status: SimulationRunStatus }) {
  switch (status) {
    case 'Running':
      return <PlayCircle aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />;
    case 'Completed':
      return <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />;
    case 'Halted':
      return <StopCircle aria-hidden="true" className="h-4 w-4 text-[#F4D9DC]" />;
    case 'Paused':
    case 'Not Started':
    default:
      return <CirclePause aria-hidden="true" className="h-4 w-4 text-[#B98DAA]" />;
  }
}

export function SimulationProgressPanel({
  currentDay,
  totalDays,
  simulationStatus,
}: SimulationProgressPanelProps) {
  const safeTotal = totalDays > 0 ? totalDays : 15;
  const clampedDay =
    currentDay !== null ? Math.max(0, Math.min(safeTotal, Math.round(currentDay))) : null;

  const progressPercent =
    clampedDay !== null ? Math.round(((safeTotal - clampedDay) / safeTotal) * 100) : 0;

  const daysAxis = Array.from({ length: safeTotal + 1 }, (_, idx) => safeTotal - idx);

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/44 p-5 transition-colors duration-200 hover:border-[#F5DB83]/74">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/60 via-[#F5DB83]/92 to-[#B98DAA]/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.13),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_55%)]"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Simulation Progress
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              15-day countdown from Day {safeTotal} down to Event Day (Day 0).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-xl border border-[#F5DB83]/28 bg-[#240D32]/55 px-3.5 py-2">
              <div className="text-[11px] text-[#D8BED2]">Simulation Status</div>
              <div className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
                <StatusIcon status={simulationStatus} />
                <span>{simulationStatus}</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#F5DB83]/28 bg-[#240D32]/55 px-3.5 py-2 text-right">
              <div className="text-[11px] text-[#D8BED2]">Current Day</div>
              <div className="mt-0.5 font-[var(--font-display)] text-lg leading-none font-bold tabular-nums text-[#FFF9F5]">
                {clampedDay !== null ? `Day ${clampedDay}` : 'Day --'}
              </div>
            </div>
          </div>
        </div>

        {/* Continuous Progress Bar + 16-Day Node Rail */}
        <div className="mt-5 space-y-3 border-t border-[#F5DB83]/20 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-[var(--font-mono)] tabular-nums text-[#EFE0EC]">
              Day {safeTotal} (Start)
            </span>
            <span className="font-[var(--font-mono)] font-semibold tabular-nums text-[#F5DB83]">
              {clampedDay !== null ? `${progressPercent}% finished` : '0% · Waiting to start'}
            </span>
            <span className="font-[var(--font-mono)] tabular-nums text-[#EFE0EC]">
              Day 0 (Event Day)
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Simulation progression from Day 15 to Day 0"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            className="h-2.5 w-full overflow-hidden rounded-full border border-[#F5DB83]/30 bg-[#240D32]/65"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B98DAA] via-[#F4D9DC] to-[#F5DB83] shadow-[0_0_12px_rgba(245,219,131,0.5)] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* 16-Day Discrete Node Track (Day 15 -> Day 0) */}
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-16">
            {daysAxis.map((dayNum) => {
              const isCompleted =
                clampedDay !== null &&
                (dayNum > clampedDay || (simulationStatus === 'Completed' && dayNum === 0));
              const isCurrent =
                clampedDay !== null &&
                dayNum === clampedDay &&
                !(simulationStatus === 'Completed' && dayNum === 0);

              return (
                <div
                  key={dayNum}
                  className={`flex flex-col items-center justify-center rounded-lg border py-1.5 text-center transition-all ${
                    isCurrent
                      ? 'border-[#F5DB83] bg-[#F5DB83]/20 text-[#F5DB83] shadow-[0_0_12px_rgba(245,219,131,0.28)]'
                      : isCompleted
                        ? 'border-[#B98DAA]/55 bg-[#B98DAA]/25 text-[#FFF9F5]'
                        : 'border-[#F5DB83]/16 bg-[#240D32]/45 text-[#D8BED2]'
                  }`}
                >
                  <span className="font-[var(--font-mono)] text-[10px] font-semibold tabular-nums">
                    D{dayNum}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[#E4CEE0]">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2 w-2 rounded-xs bg-[#B98DAA]" />
              <span>Finished Days</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-xs bg-[#F5DB83] shadow-[0_0_6px_rgba(245,219,131,0.85)]"
              />
              <span>Today</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-xs border border-[#F5DB83]/30 bg-[#240D32]"
              />
              <span>Upcoming Days</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
