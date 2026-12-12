import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Clock3, CheckCircle2, Sparkles } from 'lucide-react';
import type {
  SimulationDayRecord,
  SimulationRunStatus,
  TimelineDayStatus,
} from '../../types/dashboard';
import { clampPercentage, formatInrAmount } from '../../utils/formatters';
import { EventDetailItem } from './EventDetailItem';

interface DailyTurnTimelinePanelProps {
  currentDay: number | null;
  totalDays: number;
  simulationStatus: SimulationRunStatus;
  days: readonly SimulationDayRecord[];
}

type DayFilter = 'All' | 'Completed' | 'Current' | 'Upcoming';

const DAY_FILTERS: readonly DayFilter[] = ['All', 'Completed', 'Current', 'Upcoming'];

const SUPPORTED_TURN_EVENT_TYPES = [
  'Passive Resource Change',
  'Crisis Generation',
  'AI Strategic Decision',
  'Action Outcome',
  'Updated Resource State',
] as const;

function deriveDayStatus(
  day: number,
  currentDay: number | null,
  simulationStatus: SimulationRunStatus,
  explicitStatus?: TimelineDayStatus
): TimelineDayStatus {
  if (explicitStatus) {
    return explicitStatus;
  }
  if (currentDay === null) {
    return 'upcoming';
  }
  if (day > currentDay || (simulationStatus === 'Completed' && day === 0)) {
    return 'completed';
  }
  if (day === currentDay) {
    return 'current';
  }
  return 'upcoming';
}

function DayStatusLabel({ status }: { status: TimelineDayStatus }) {
  if (status === 'current') {
    return (
      <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-[11px] font-semibold text-[#F5DB83]">
        <Sparkles aria-hidden="true" className="h-3 w-3" />
        <span>Current Day</span>
      </span>
    );
  }
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-[11px] font-medium text-[#F4D9DC]">
        <CheckCircle2 aria-hidden="true" className="h-3 w-3 text-[#B98DAA]" />
        <span>Completed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-[11px] text-[#D8BED2]">
      <Clock3 aria-hidden="true" className="h-3 w-3 text-[#B98DAA]/75" />
      <span>Upcoming</span>
    </span>
  );
}

export function DailyTurnTimelinePanel({
  currentDay,
  totalDays,
  simulationStatus,
  days,
}: DailyTurnTimelinePanelProps) {
  const safeTotal = totalDays > 0 ? totalDays : 15;
  const [filter, setFilter] = useState<DayFilter>('All');
  const [expandedDays, setExpandedDays] = useState<Record<number, boolean>>(() =>
    currentDay !== null ? { [currentDay]: true } : {}
  );

  const timelineRows = useMemo(() => {
    const recordByDay = new Map<number, SimulationDayRecord>();
    for (const record of days) {
      recordByDay.set(record.day, record);
    }

    return Array.from({ length: safeTotal + 1 }, (_, idx) => {
      const day = safeTotal - idx;
      const record = recordByDay.get(day);
      const status = deriveDayStatus(day, currentDay, simulationStatus, record?.status);
      return {
        day,
        status,
        events: record?.events ?? [],
        resourceSnapshot: record?.resourceSnapshot ?? null,
      };
    });
  }, [days, safeTotal, currentDay, simulationStatus]);

  const filteredRows = useMemo(() => {
    if (filter === 'All') {
      return timelineRows;
    }
    const target = filter.toLowerCase() as TimelineDayStatus;
    return timelineRows.filter((row) => row.status === target);
  }, [timelineRows, filter]);

  const toggleDay = (day: number) => {
    setExpandedDays((prev) => ({
      ...prev,
      [day]: !prev[day],
    }));
  };

  const totalRecordedEvents = useMemo(
    () => timelineRows.reduce((sum, row) => sum + row.events.length, 0),
    [timelineRows]
  );

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-colors duration-200 hover:border-[#F5DB83]/72">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#F4D9DC]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.11),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(185,141,170,0.10),transparent_55%)]"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Day-by-Day Activity
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              Follow every day from Day {safeTotal} down to Day 0. Click any day to see what happened and how money and energy changed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <div
              role="group"
              aria-label="Filter timeline days by status"
              className="flex items-center gap-1 rounded-xl border border-[#F5DB83]/25 bg-[#240D32]/55 p-1"
            >
              {DAY_FILTERS.map((option) => {
                const isActive = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFilter(option)}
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

            <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83] whitespace-nowrap">
              {totalRecordedEvents === 1 ? '1 event' : `${totalRecordedEvents} events`}
            </span>
          </div>
        </div>

        <div className="mt-4 border-t border-[#F5DB83]/20 pt-4">
          {filteredRows.length === 0 ? (
            <div className="rounded-xl border border-[#F5DB83]/20 bg-[#240D32]/48 px-4 py-6 text-center text-xs text-[#E4CEE0]">
              No simulation days are currently in the <span className="font-semibold text-[#F5DB83]">{filter}</span> state.
            </div>
          ) : (
            <ol className="relative space-y-2.5">
              {filteredRows.map((row, idx) => {
                const isExpanded = Boolean(expandedDays[row.day]);
                const snapshot = row.resourceSnapshot;
                const hypePct = clampPercentage(snapshot?.crowdHypePercent ?? null);
                const energyPct = clampPercentage(snapshot?.teamEnergyPercent ?? null);
                const isLast = idx === filteredRows.length - 1;

                return (
                  <li key={row.day} className="relative pl-6">
                    {/* Vertical timeline connector */}
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute top-6 bottom-[-14px] left-[9px] w-[1.5px] bg-gradient-to-b from-[#F5DB83]/38 to-[#B98DAA]/22"
                      />
                    )}

                    {/* Node marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-4 left-[3px] h-3.5 w-3.5 rounded-full border ${
                        row.status === 'current'
                          ? 'border-[#F5DB83] bg-[#F5DB83] shadow-[0_0_10px_rgba(245,219,131,0.8)]'
                          : row.status === 'completed'
                            ? 'border-[#F5DB83]/70 bg-[#B98DAA]'
                            : 'border-[#F5DB83]/28 bg-[#240D32]'
                      }`}
                    />

                    <div
                      className={`overflow-hidden rounded-xl border transition-colors ${
                        row.status === 'current'
                          ? 'border-[#F5DB83]/62 bg-[#341547]/58'
                          : 'border-[#F5DB83]/22 bg-[#240D32]/48 hover:border-[#F5DB83]/42'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleDay(row.day)}
                        className="flex w-full flex-col gap-2 px-4 py-3 text-left sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-[#F5DB83]">
                            {isExpanded ? (
                              <ChevronDown aria-hidden="true" className="h-4 w-4" />
                            ) : (
                              <ChevronRight aria-hidden="true" className="h-4 w-4" />
                            )}
                          </span>

                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-[var(--font-display)] text-base font-bold tabular-nums text-[#FFF9F5]">
                                Day {row.day}
                              </span>
                              {row.day === safeTotal && (
                                <span className="font-[var(--font-mono)] text-[10px] text-[#E4CEE0]">
                                  First Day
                                </span>
                              )}
                              {row.day === 0 && (
                                <span className="font-[var(--font-mono)] text-[10px] text-[#F5DB83]">
                                  Event Day
                                </span>
                              )}
                              <DayStatusLabel status={row.status} />
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-7 font-[var(--font-mono)] text-[11px] tabular-nums text-[#E4CEE0] sm:pl-0">
                          <span>
                            Budget:{' '}
                            <strong className="font-semibold text-[#FFF9F5]">
                              {formatInrAmount(snapshot?.budgetInr ?? null)}
                            </strong>
                          </span>
                          <span>
                            Crowd Hype:{' '}
                            <strong className="font-semibold text-[#FFF9F5]">
                              {hypePct !== null ? `${hypePct}%` : '--%'}
                            </strong>
                          </span>
                          <span>
                            Team Energy:{' '}
                            <strong className="font-semibold text-[#FFF9F5]">
                              {energyPct !== null ? `${energyPct}%` : '--%'}
                            </strong>
                          </span>
                          <span className="text-[#F5DB83]">
                            {row.events.length === 1
                              ? '1 event'
                              : `${row.events.length} events`}
                          </span>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#F5DB83]/18 bg-[#1E0A2A]/45 px-4 py-3.5">
                          {row.events.length > 0 ? (
                            <div className="space-y-2.5">
                              {row.events.map((event) => (
                                <EventDetailItem key={event.id} event={event} />
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-xl border border-[#F5DB83]/16 bg-[#240D32]/46 p-3.5">
                              <p className="text-xs font-medium text-[#FFF9F5]">
                                Nothing recorded for Day {row.day} yet.
                              </p>
                              <p className="mt-1 text-[11px] leading-relaxed text-[#D8BED2]">
                                Once this day plays out, you will see each step here:{' '}
                                {SUPPORTED_TURN_EVENT_TYPES.join(' · ')}.
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </article>
  );
}
