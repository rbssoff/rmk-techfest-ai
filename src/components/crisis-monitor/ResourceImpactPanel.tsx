import { ArrowDownRight, ArrowUpRight, Info, Minus } from 'lucide-react';
import type { CrisisRecord } from '../../types/dashboard';
import { formatInrDelta } from '../../utils/formatters';

interface ResourceImpactPanelProps {
  /** The crisis being inspected (the focused active crisis, or the most recent one). */
  activeCrisis: CrisisRecord | null;
}

function formatPercentChange(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return '--%';
  }
  if (value === 0) {
    return '0%';
  }
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

function formatDayChange(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return '--';
  }
  if (value === 0) {
    return 'No shift';
  }
  const rounded = Math.round(value);
  const absVal = Math.abs(rounded);
  return `${rounded > 0 ? '+' : '-'}${absVal} ${absVal === 1 ? 'day' : 'days'}`;
}

function DeltaMark({ value }: { value: number | null }) {
  if (value === null || value === 0) {
    return <Minus aria-hidden="true" className="h-3 w-3 text-[#B98DAA] shrink-0" />;
  }
  if (value > 0) {
    return <ArrowUpRight aria-hidden="true" className="h-3 w-3 text-[#F5DB83] shrink-0" />;
  }
  return <ArrowDownRight aria-hidden="true" className="h-3 w-3 text-[#F4D9DC] shrink-0" />;
}

export function ResourceImpactPanel({ activeCrisis }: ResourceImpactPanelProps) {
  // Crisis Impact = damage caused by the crisis itself (estimate first, then actual).
  // AI Response = what the AI's action changed. Final Outcome = crisis + AI response as applied.
  const estimated = activeCrisis?.estimatedImpact ?? null;
  const crisisActual = activeCrisis?.actualImpact ?? null;
  const response = activeCrisis?.aiResponseImpact ?? null;
  const outcome = activeCrisis?.finalOutcomeImpact ?? null;

  const rows = [
    {
      metric: 'Budget (₹)',
      crisisRaw: crisisActual?.budgetDeltaInr ?? estimated?.budgetDeltaInr ?? null,
      crisisText: crisisActual
        ? formatInrDelta(crisisActual.budgetDeltaInr)
        : estimated
          ? formatInrDelta(estimated.budgetDeltaInr)
          : 'Δ ₹ --',
      estText:
        estimated && crisisActual && estimated.budgetDeltaInr !== crisisActual.budgetDeltaInr
          ? `est. ${formatInrDelta(estimated.budgetDeltaInr)}`
          : null,
      respRaw: response?.budgetDeltaInr ?? null,
      respText: response ? formatInrDelta(response.budgetDeltaInr) : 'Pending',
      outRaw: outcome?.budgetDeltaInr ?? null,
      outText: outcome ? formatInrDelta(outcome.budgetDeltaInr) : 'Pending',
    },
    {
      metric: 'Crowd Hype (%)',
      crisisRaw: crisisActual?.crowdHypeDelta ?? estimated?.crowdHypeDelta ?? null,
      crisisText: crisisActual
        ? formatPercentChange(crisisActual.crowdHypeDelta)
        : estimated
          ? formatPercentChange(estimated.crowdHypeDelta)
          : '--%',
      estText:
        estimated && crisisActual && estimated.crowdHypeDelta !== crisisActual.crowdHypeDelta
          ? `est. ${formatPercentChange(estimated.crowdHypeDelta)}`
          : null,
      respRaw: response?.crowdHypeDelta ?? null,
      respText: response ? formatPercentChange(response.crowdHypeDelta) : 'Pending',
      outRaw: outcome?.crowdHypeDelta ?? null,
      outText: outcome ? formatPercentChange(outcome.crowdHypeDelta) : 'Pending',
    },
    {
      metric: 'Team Energy (%)',
      crisisRaw: crisisActual?.teamEnergyDelta ?? estimated?.teamEnergyDelta ?? null,
      crisisText: crisisActual
        ? formatPercentChange(crisisActual.teamEnergyDelta)
        : estimated
          ? formatPercentChange(estimated.teamEnergyDelta)
          : '--%',
      estText:
        estimated && crisisActual && estimated.teamEnergyDelta !== crisisActual.teamEnergyDelta
          ? `est. ${formatPercentChange(estimated.teamEnergyDelta)}`
          : null,
      respRaw: response?.teamEnergyDelta ?? null,
      respText: response ? formatPercentChange(response.teamEnergyDelta) : 'Pending',
      outRaw: outcome?.teamEnergyDelta ?? null,
      outText: outcome ? formatPercentChange(outcome.teamEnergyDelta) : 'Pending',
    },
    {
      metric: 'Days Remaining',
      crisisRaw: crisisActual?.daysRemainingDelta ?? estimated?.daysRemainingDelta ?? null,
      crisisText: crisisActual
        ? formatDayChange(crisisActual.daysRemainingDelta)
        : estimated
          ? formatDayChange(estimated.daysRemainingDelta)
          : '--',
      estText: null,
      respRaw: response?.daysRemainingDelta ?? null,
      respText: response ? formatDayChange(response.daysRemainingDelta) : 'Pending',
      outRaw: outcome?.daysRemainingDelta ?? null,
      outText: outcome ? formatDayChange(outcome.daysRemainingDelta) : 'Pending',
    },
  ] as const;

  return (
    <article className="glass-mauve group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5DB83]/72 lg:col-span-5">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/60 via-[#F5DB83]/90 to-[#B98DAA]/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.12),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
            How Resources Are Affected
          </h3>
          <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
            Crisis Impact · AI Response · Final Outcome
          </span>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
          {activeCrisis
            ? `${activeCrisis.title} (Day ${activeCrisis.simulationDay}, ${activeCrisis.status}): see what the problem did on its own, what the AI response changed, and what really happened to the resources.`
            : 'See how a problem affects available money, crowd excitement, team energy, and remaining days.'}
        </p>

        <div className="mt-4 overflow-x-auto border-t border-[#F5DB83]/22 pt-2">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#F5DB83]/18 text-[11px] font-medium text-[#D8BED2]">
                <th className="py-2 pr-2 font-medium">Resource</th>
                <th className="py-2 px-2 text-right font-medium text-[#F4D9DC]">Crisis Impact</th>
                <th className="py-2 px-2 text-right font-medium text-[#F5DB83]">AI Response</th>
                <th className="py-2 pl-2 text-right font-medium text-[#FFF9F5]">Final Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5DB83]/16">
              {rows.map((row) => (
                <tr key={row.metric}>
                  <td className="py-2.5 pr-2 font-medium text-[#FFF9F5]">{row.metric}</td>
                  <td className="py-2.5 px-2 text-right font-[var(--font-mono)] text-xs tabular-nums">
                    <span className="inline-flex items-center justify-end gap-1 text-[#F4D9DC]">
                      <DeltaMark value={row.crisisRaw} />
                      <span>{row.crisisText}</span>
                    </span>
                    {row.estText && (
                      <div className="text-[10px] text-[#D8BED2]">{row.estText}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-2 text-right font-[var(--font-mono)] text-xs tabular-nums">
                    <span
                      className={`inline-flex items-center justify-end gap-1 ${
                        response === null ? 'text-[#D8BED2]' : 'text-[#F5DB83]'
                      }`}
                    >
                      {response !== null && <DeltaMark value={row.respRaw} />}
                      <span>{row.respText}</span>
                    </span>
                  </td>
                  <td className="py-2.5 pl-2 text-right font-[var(--font-mono)] text-xs tabular-nums">
                    <span
                      className={`inline-flex items-center justify-end gap-1 ${
                        outcome === null ? 'text-[#D8BED2]' : 'text-[#FFF9F5]'
                      }`}
                    >
                      {outcome !== null && <DeltaMark value={row.outRaw} />}
                      <span>{row.outText}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="relative mt-4 rounded-xl border border-[#F5DB83]/28 bg-[#240D32]/52 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#E4CEE0]">
        <div className="mb-0.5 flex items-center gap-1.5 font-semibold text-[#F5DB83]">
          <Info aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>Crisis Impact · AI Response · Final Outcome</span>
        </div>
        <p>
          Crisis Impact is the damage the problem causes on its own (an early estimate first, then the actual hit). AI Response is what the AI&apos;s action changed. Final Outcome is the two combined, as actually applied to the resources.
        </p>
      </div>
    </article>
  );
}
