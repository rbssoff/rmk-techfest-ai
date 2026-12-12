import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  IndianRupee,
  Minus,
  Users,
  Zap,
} from 'lucide-react';
import type { SimulationMetricsState } from '../../types/dashboard';
import { clampPercentage, formatInrAmount, formatInrDelta } from '../../utils/formatters';
import { SimulationMetricCard } from '../ui/SimulationMetricCard';

interface LiveSimulationStatusCardsProps {
  metrics: SimulationMetricsState;
}

export function LiveSimulationStatusCards({ metrics }: LiveSimulationStatusCardsProps) {
  const hasBudget = metrics.budgetInr !== null;
  const hasBudgetDelta = metrics.budgetDeltaInr !== null;
  const budgetDeltaValue = metrics.budgetDeltaInr ?? 0;

  const crowdHype = clampPercentage(metrics.crowdHypePercent);
  const teamEnergy = clampPercentage(metrics.teamEnergyPercent);

  const totalDays = metrics.totalDays > 0 ? metrics.totalDays : 15;
  const daysRemaining =
    metrics.daysRemaining !== null
      ? Math.max(0, Math.min(totalDays, Math.round(metrics.daysRemaining)))
      : null;

  const energyFilledCells = teamEnergy !== null ? Math.round((teamEnergy / 100) * 10) : 0;

  const countdownDays = Array.from({ length: totalDays + 1 }, (_, index) => totalDays - index);

  return (
    <div aria-label="Live simulation status metrics">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 px-0.5 [text-shadow:0_2px_12px_rgba(32,10,45,0.72)]">
        <div className="flex items-center gap-2 text-xs">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-xs bg-[#F5DB83] shadow-[0_0_8px_rgba(245,219,131,0.85)]"
          />
          <span className="font-semibold text-[#FFF9F5]">
            Live Simulation Status
          </span>
        </div>
        <span className="font-[var(--font-mono)] text-[11px] font-medium text-[#F4D9DC]">
          {hasBudget || crowdHype !== null || teamEnergy !== null || daysRemaining !== null
            ? 'Showing live event numbers'
            : 'Waiting for the simulation to start'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {/* 1. BUDGET (INR) */}
        <SimulationMetricCard
          label="Budget"
          category="Available Money (₹)"
          value={formatInrAmount(metrics.budgetInr)}
          isPlaceholder={!hasBudget}
          surfaceVariant="plum"
          accentLineClass="from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#B98DAA]/55"
          icon={<IndianRupee className="h-5 w-5" />}
          footerText="How much money is available to run the event."
        >
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F5DB83]/30 bg-[#240D32]/50 px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#EFE0EC]">
              {!hasBudgetDelta ? (
                <Minus aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />
              ) : budgetDeltaValue > 0 ? (
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />
              ) : budgetDeltaValue < 0 ? (
                <ArrowDownRight aria-hidden="true" className="h-3.5 w-3.5 text-[#F4D9DC]" />
              ) : (
                <Minus aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />
              )}
              <span>
                {!hasBudgetDelta
                  ? 'Recent money change'
                  : budgetDeltaValue > 0
                    ? 'Money added'
                    : budgetDeltaValue < 0
                      ? 'Money spent'
                      : 'No change'}
              </span>
            </span>

            <span
              className={`font-[var(--font-mono)] font-medium tabular-nums ${
                !hasBudgetDelta
                  ? 'text-[#E4CEE0]'
                  : budgetDeltaValue > 0
                    ? 'text-[#F5DB83]'
                    : budgetDeltaValue < 0
                      ? 'text-[#F4D9DC]'
                      : 'text-[#FFF9F5]'
              }`}
            >
              {formatInrDelta(metrics.budgetDeltaInr)}
            </span>
          </div>
        </SimulationMetricCard>

        {/* 2. CROWD HYPE (%) */}
        <SimulationMetricCard
          label="Crowd Hype"
          category="Audience Excitement"
          value={crowdHype !== null ? `${crowdHype}%` : '--%'}
          isPlaceholder={crowdHype === null}
          surfaceVariant="plum"
          accentLineClass="from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#B98DAA]/55"
          icon={<Users className="h-5 w-5" />}
          footerText={
            metrics.crowdHypeDelta !== null
              ? `How excited people are about the event (${
                  metrics.crowdHypeDelta > 0 ? '+' : ''
                }${metrics.crowdHypeDelta}% change).`
              : 'How excited people are about the event.'
          }
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#EFE0EC]">
              <span>Excitement level</span>
              <span className="font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                {crowdHype !== null ? `${crowdHype} / 100` : '-- / 100'}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Crowd Hype percentage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={crowdHype ?? undefined}
              className="relative h-2.5 w-full overflow-hidden rounded-full border border-[#F5DB83]/30 bg-[#240D32]/58"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B98DAA] via-[#F4D9DC] to-[#F5DB83] shadow-[0_0_12px_rgba(245,219,131,0.5)] transition-all duration-500 ease-out"
                style={{ width: `${crowdHype ?? 0}%` }}
              />
            </div>
          </div>
        </SimulationMetricCard>

        {/* 3. TEAM ENERGY (%) */}
        <SimulationMetricCard
          label="Team Energy"
          category="Team Stamina"
          value={teamEnergy !== null ? `${teamEnergy}%` : '--%'}
          isPlaceholder={teamEnergy === null}
          surfaceVariant="plum"
          accentLineClass="from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#B98DAA]/55"
          icon={<Zap className="h-5 w-5" />}
          footerText={
            metrics.teamEnergyDelta !== null
              ? `How well the organising team is doing (${
                  metrics.teamEnergyDelta > 0 ? '+' : ''
                }${metrics.teamEnergyDelta}% change).`
              : 'How well the organising team is doing.'
          }
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#EFE0EC]">
              <span>Team energy level</span>
              <span className="font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                {teamEnergy !== null ? `${teamEnergy} / 100` : '-- / 100'}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Team Energy percentage"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={teamEnergy ?? undefined}
              className="grid grid-cols-10 gap-1"
            >
              {Array.from({ length: 10 }, (_, idx) => {
                const isFilled = teamEnergy !== null && idx < energyFilledCells;
                return (
                  <span
                    key={idx}
                    className={`h-2.5 rounded-xs border transition-all duration-300 ${
                      isFilled
                        ? 'border-[#F5DB83]/80 bg-gradient-to-t from-[#DF923F] to-[#F5DB83] shadow-[0_0_8px_rgba(245,219,131,0.5)]'
                        : 'border-[#F5DB83]/22 bg-[#240D32]/52'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </SimulationMetricCard>

        {/* 4. DAYS REMAINING (Day 15 -> Day 0) */}
        <SimulationMetricCard
          label="Days Remaining"
          category="Event Countdown"
          value={daysRemaining !== null ? `Day ${daysRemaining}` : 'Day --'}
          isPlaceholder={daysRemaining === null}
          surfaceVariant="plum"
          accentLineClass="from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#B98DAA]/55"
          icon={<CalendarClock className="h-5 w-5" />}
          footerText={
            daysRemaining !== null
              ? `How many days are left in the simulation (Day ${daysRemaining} of ${totalDays} to 0).`
              : `How many days are left in the simulation (Day ${totalDays} down to Day 0).`
          }
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-[var(--font-mono)] tabular-nums text-[#EFE0EC]">
                Day {totalDays}
              </span>
              <span className="font-semibold text-[#F5DB83]">
                {daysRemaining !== null
                  ? `Active: Day ${daysRemaining}`
                  : 'Current Day: --'}
              </span>
              <span className="font-[var(--font-mono)] tabular-nums text-[#EFE0EC]">
                Day 0
              </span>
            </div>

            <div
              aria-label={
                daysRemaining !== null
                  ? `Simulation countdown at Day ${daysRemaining} out of ${totalDays} to 0`
                  : `Countdown scale from Day ${totalDays} to Day 0, awaiting start`
              }
              className="grid grid-cols-16 gap-0.5"
            >
              {countdownDays.map((dayNumber) => {
                const isCurrentDay = daysRemaining !== null && dayNumber === daysRemaining;
                const isElapsed = daysRemaining !== null && dayNumber > daysRemaining;
                const isRemaining = daysRemaining !== null && dayNumber < daysRemaining;

                return (
                  <span
                    key={dayNumber}
                    title={`Day ${dayNumber}`}
                    className={`h-2.5 rounded-[2px] transition-all duration-300 ${
                      isCurrentDay
                        ? 'scale-y-110 bg-[#F5DB83] ring-1 ring-[#FFF9F5] shadow-[0_0_10px_rgba(245,219,131,0.9)]'
                        : isRemaining
                          ? 'bg-[#B98DAA]/65'
                          : isElapsed
                            ? 'border border-[#B98DAA]/18 bg-[#240D32]/65'
                            : 'border border-[#F5DB83]/22 bg-[#240D32]/52'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </SimulationMetricCard>
      </div>
    </div>
  );
}
