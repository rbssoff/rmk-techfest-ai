import { BrainCircuit } from 'lucide-react';
import type { AiDecisionPerformanceRecord } from '../../types/dashboard';
import { formatSignedPercentDelta } from '../../utils/analyticsCalculations';
import { formatInrDelta } from '../../utils/formatters';
import { MascotMiniMark } from '../ui/MascotAvatar';

interface AiDecisionPerformancePanelProps {
  decisionsMadeCount: number | null;
  comparisons: readonly AiDecisionPerformanceRecord[];
}

function formatImpactLine(
  budgetDelta: number | null | undefined,
  hypeDelta: number | null | undefined,
  energyDelta: number | null | undefined
): string {
  const parts: string[] = [];
  if (budgetDelta !== null && budgetDelta !== undefined && !Number.isNaN(budgetDelta)) {
    parts.push(`Budget ${formatInrDelta(budgetDelta)}`);
  }
  if (hypeDelta !== null && hypeDelta !== undefined && !Number.isNaN(hypeDelta)) {
    parts.push(`Hype ${formatSignedPercentDelta(hypeDelta)}`);
  }
  if (energyDelta !== null && energyDelta !== undefined && !Number.isNaN(energyDelta)) {
    parts.push(`Energy ${formatSignedPercentDelta(energyDelta)}`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Not recorded';
}

function formatVarianceSummary(record: AiDecisionPerformanceRecord): string {
  if (!record.expectedImpact || !record.actualImpact) {
    return 'Awaiting outcome';
  }

  const diffs: string[] = [];
  const expB = record.expectedImpact.budgetDeltaInr;
  const actB = record.actualImpact.budgetDeltaInr;
  if (expB !== null && expB !== undefined && actB !== null && actB !== undefined) {
    diffs.push(`Budget ${formatInrDelta(actB - expB)}`);
  }

  const expH = record.expectedImpact.crowdHypeDelta;
  const actH = record.actualImpact.crowdHypeDelta;
  if (expH !== null && expH !== undefined && actH !== null && actH !== undefined) {
    diffs.push(`Hype ${formatSignedPercentDelta(actH - expH)}`);
  }

  const expE = record.expectedImpact.teamEnergyDelta;
  const actE = record.actualImpact.teamEnergyDelta;
  if (expE !== null && expE !== undefined && actE !== null && actE !== undefined) {
    diffs.push(`Energy ${formatSignedPercentDelta(actE - expE)}`);
  }

  return diffs.length > 0 ? diffs.join(' · ') : 'No comparable delta';
}

export function AiDecisionPerformancePanel({
  decisionsMadeCount,
  comparisons,
}: AiDecisionPerformancePanelProps) {
  const resolvedCount = comparisons.filter((entry) => entry.actualImpact !== null).length;

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/42 p-5 transition-colors duration-200 hover:border-[#F5DB83]/72">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/65 via-[#F5DB83]/92 to-[#F4D9DC]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.11),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(185,141,170,0.10),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
              <BrainCircuit aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Performance Metrics</span>
            </div>
            <h3 className="mt-0.5 font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Expected Impact vs. Actual Impact
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              Compare what the AI Event Manager predicted with what actually changed after each decision.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="rounded-xl border border-[#F5DB83]/26 bg-[#240D32]/55 px-3.5 py-2 text-right">
              <div className="text-[11px] text-[#D8BED2]">Decisions Made</div>
              <div className="mt-0.5 font-[var(--font-display)] text-lg leading-none font-bold tabular-nums text-[#FFF9F5]">
                {decisionsMadeCount !== null ? decisionsMadeCount : '--'}
              </div>
            </div>

            <div className="rounded-xl border border-[#F5DB83]/26 bg-[#240D32]/55 px-3.5 py-2 text-right">
              <div className="text-[11px] text-[#D8BED2]">Results Recorded</div>
              <div className="mt-0.5 font-[var(--font-display)] text-lg leading-none font-bold tabular-nums text-[#F5DB83]">
                {comparisons.length > 0 ? resolvedCount : '--'}
              </div>
            </div>
          </div>
        </div>

        {comparisons.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center gap-2.5 rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/48 px-4 py-6 text-center sm:flex-row sm:text-left">
            <MascotMiniMark className="h-7 w-7 shrink-0" />
            <div className="text-xs leading-relaxed text-[#E4CEE0]">
              <span className="font-semibold text-[#F5DB83]">
                No AI decision results recorded yet.
              </span>{' '}
              Once the AI Event Manager makes choices and each day ends, Expected Impact vs. Actual Impact will be compared here.
            </div>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto border-t border-[#F5DB83]/20 pt-2">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#F5DB83]/18 text-[11px] font-medium text-[#D8BED2]">
                  <th className="py-2 pr-3 font-medium whitespace-nowrap">Day</th>
                  <th className="py-2 pr-3 font-medium">AI Choice</th>
                  <th className="py-2 pr-3 font-medium">Result</th>
                  <th className="py-2 pr-3 font-medium">Expected Impact</th>
                  <th className="py-2 pr-3 font-medium">Actual Impact</th>
                  <th className="py-2 text-right font-medium whitespace-nowrap">
                    Difference
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5DB83]/14">
                {comparisons.map((record) => (
                  <tr key={record.id}>
                    <td className="py-2.5 pr-3 font-[var(--font-mono)] font-semibold tabular-nums text-[#F5DB83] whitespace-nowrap">
                      Day {record.day}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#FFF9F5]">
                      {record.actionTitle}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`font-[var(--font-mono)] ${
                          record.outcomeStatus ? 'text-[#F4D9DC]' : 'text-[#D8BED2]'
                        }`}
                      >
                        {record.outcomeStatus ?? 'Pending outcome'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-[var(--font-mono)] tabular-nums text-[#E4CEE0]">
                      {formatImpactLine(
                        record.expectedImpact?.budgetDeltaInr,
                        record.expectedImpact?.crowdHypeDelta,
                        record.expectedImpact?.teamEnergyDelta
                      )}
                    </td>
                    <td className="py-2.5 pr-3 font-[var(--font-mono)] tabular-nums text-[#FFF9F5]">
                      {formatImpactLine(
                        record.actualImpact?.budgetDeltaInr,
                        record.actualImpact?.crowdHypeDelta,
                        record.actualImpact?.teamEnergyDelta
                      )}
                    </td>
                    <td className="py-2.5 text-right font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                      {formatVarianceSummary(record)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </article>
  );
}
