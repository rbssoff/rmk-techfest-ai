import { ArrowDownRight, ArrowUpRight, Info, Minus } from 'lucide-react';
import type { AgentExpectedImpact } from '../../types/dashboard';
import { formatInrDelta } from '../../utils/formatters';

interface ExpectedImpactPanelProps {
  impact: AgentExpectedImpact;
}

function formatPercentDelta(delta: number | null): string {
  if (delta === null || Number.isNaN(delta)) {
    return '--%';
  }
  if (delta === 0) {
    return '0%';
  }
  const rounded = Math.round(delta);
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

function DeltaDirectionIcon({ value }: { value: number | null }) {
  if (value === null || value === 0) {
    return <Minus aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />;
  }
  if (value > 0) {
    return <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />;
  }
  return <ArrowDownRight aria-hidden="true" className="h-3.5 w-3.5 text-[#F4D9DC]" />;
}

export function ExpectedImpactPanel({ impact }: ExpectedImpactPanelProps) {
  const impactRows = [
    {
      label: 'Budget',
      raw: impact.budgetDeltaInr,
      formatted: formatInrDelta(impact.budgetDeltaInr),
    },
    {
      label: 'Crowd Hype',
      raw: impact.crowdHypeDelta,
      formatted: formatPercentDelta(impact.crowdHypeDelta),
    },
    {
      label: 'Team Energy',
      raw: impact.teamEnergyDelta,
      formatted: formatPercentDelta(impact.teamEnergyDelta),
    },
  ] as const;

  return (
    <article className="glass-plum group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5DB83]/72 lg:col-span-5">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#B98DAA]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.12),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
            Expected Impact
          </h3>
          <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
            What We Expect to Happen
          </span>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
          Estimated changes in money, crowd excitement, and team energy if this action works as planned.
        </p>

        <div className="mt-4 divide-y divide-[#F5DB83]/18 border-t border-[#F5DB83]/22">
          {impactRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-[#FFF9F5]">
                <DeltaDirectionIcon value={row.raw} />
                <span>{row.label}</span>
              </div>

              <span
                className={`font-[var(--font-mono)] text-sm font-semibold tabular-nums ${
                  row.raw === null
                    ? 'text-[#D8BED2]'
                    : row.raw > 0
                      ? 'text-[#F5DB83]'
                      : row.raw < 0
                        ? 'text-[#F4D9DC]'
                        : 'text-[#FFF9F5]'
                }`}
              >
                {row.formatted}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Explicit Expected Impact vs. Actual Impact Distinction */}
      <div className="relative mt-4 rounded-xl border border-[#F5DB83]/28 bg-[#240D32]/52 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#E4CEE0]">
        <div className="mb-0.5 flex items-center gap-1.5 font-semibold text-[#F5DB83]">
          <Info aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>Prediction Before the Day Ends</span>
        </div>
        <p>
          Expected Impact is what the AI predicts before taking action. Actual Impact is recorded only after the day finishes.
        </p>
      </div>
    </article>
  );
}
