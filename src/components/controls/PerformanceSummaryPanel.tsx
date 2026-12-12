import type { FinalSimulationReportData } from '../../types/dashboard';
import { formatSignedPercentDelta } from '../../utils/analyticsCalculations';
import { clampPercentage, formatInrAmount, formatInrDelta } from '../../utils/formatters';

interface PerformanceSummaryPanelProps {
  report: FinalSimulationReportData;
}

export function PerformanceSummaryPanel({ report }: PerformanceSummaryPanelProps) {
  const { initialVsFinal } = report;

  const budgetDiff =
    initialVsFinal.initialBudgetInr !== null && initialVsFinal.finalBudgetInr !== null
      ? initialVsFinal.finalBudgetInr - initialVsFinal.initialBudgetInr
      : null;

  const initHype = clampPercentage(initialVsFinal.initialCrowdHypePercent);
  const finalHype = clampPercentage(initialVsFinal.finalCrowdHypePercent);
  const hypeDiff = initHype !== null && finalHype !== null ? finalHype - initHype : null;

  const initEnergy = clampPercentage(initialVsFinal.initialTeamEnergyPercent);
  const finalEnergy = clampPercentage(initialVsFinal.finalTeamEnergyPercent);
  const energyDiff = initEnergy !== null && finalEnergy !== null ? finalEnergy - initEnergy : null;

  return (
    <div className="space-y-5 border-t border-[#F5DB83]/22 pt-5">
      <div>
        <h4 className="font-[var(--font-display)] text-lg font-bold text-[#FFF9F5]">
          How the Event Performed
        </h4>
        <p className="mt-0.5 text-xs text-[#EFE0EC]">
          A clear recap of starting vs. ending numbers, big shifts, major crises, and AI Event Manager choices.
        </p>
      </div>

      {/* Overall Performance Narrative */}
      <div className="rounded-xl border border-[#F5DB83]/26 bg-[#240D32]/55 p-4">
        <div className="text-xs font-semibold text-[#F5DB83]">
          Overall Event Summary
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#FFF9F5] sm:text-sm">
          {report.overallPerformanceSummary ??
            'No written summary was provided for this simulation run.'}
        </p>
      </div>

      {/* Initial vs Final Resource Comparison */}
      <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/50 p-4">
        <div className="mb-2.5 text-xs font-semibold text-[#F5DB83]">
          Start vs. Finish Numbers
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#F5DB83]/18 text-[11px] font-medium text-[#D8BED2]">
                <th className="py-2 pr-3 font-medium">Item</th>
                <th className="py-2 pr-3 text-right font-medium">Start</th>
                <th className="py-2 pr-3 text-right font-medium">Finish</th>
                <th className="py-2 text-right font-medium">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5DB83]/14">
              <tr>
                <td className="py-2 pr-3 font-medium text-[#FFF9F5]">Budget (₹)</td>
                <td className="py-2 pr-3 text-right font-[var(--font-mono)] tabular-nums text-[#E4CEE0]">
                  {formatInrAmount(initialVsFinal.initialBudgetInr)}
                </td>
                <td className="py-2 pr-3 text-right font-[var(--font-mono)] font-semibold tabular-nums text-[#FFF9F5]">
                  {formatInrAmount(initialVsFinal.finalBudgetInr)}
                </td>
                <td className="py-2 text-right font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                  {formatInrDelta(budgetDiff)}
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium text-[#FFF9F5]">Crowd Hype (%)</td>
                <td className="py-2 pr-3 text-right font-[var(--font-mono)] tabular-nums text-[#E4CEE0]">
                  {initHype !== null ? `${initHype}%` : '--%'}
                </td>
                <td className="py-2 pr-3 text-right font-[var(--font-mono)] font-semibold tabular-nums text-[#FFF9F5]">
                  {finalHype !== null ? `${finalHype}%` : '--%'}
                </td>
                <td className="py-2 text-right font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                  {formatSignedPercentDelta(hypeDiff)}
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium text-[#FFF9F5]">Team Energy (%)</td>
                <td className="py-2 pr-3 text-right font-[var(--font-mono)] tabular-nums text-[#E4CEE0]">
                  {initEnergy !== null ? `${initEnergy}%` : '--%'}
                </td>
                <td className="py-2 pr-3 text-right font-[var(--font-mono)] font-semibold tabular-nums text-[#FFF9F5]">
                  {finalEnergy !== null ? `${finalEnergy}%` : '--%'}
                </td>
                <td className="py-2 text-right font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                  {formatSignedPercentDelta(energyDiff)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 3-Column Breakdown: Major Changes, Significant Crises, Important AI Decisions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Major Resource Changes */}
        <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/50 p-4">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#F5DB83]">Big Changes Along the Way</span>
            <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#D8BED2]">
              {report.majorResourceChanges.length}
            </span>
          </div>
          {report.majorResourceChanges.length === 0 ? (
            <p className="text-xs text-[#D8BED2]">
              No big resource changes were reported.
            </p>
          ) : (
            <ul className="divide-y divide-[#F5DB83]/14">
              {report.majorResourceChanges.map((item) => (
                <li key={item.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#FFF9F5]">
                      Day {item.day} · {item.resource}
                    </span>
                    {item.deltaText && (
                      <span className="font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                        {item.deltaText}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 leading-relaxed text-[#E4CEE0]">
                    {item.changeSummary}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Most Significant Crises Encountered */}
        <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/50 p-4">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#DF923F]">Biggest Crises Faced</span>
            <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#D8BED2]">
              {report.significantCrises.length}
            </span>
          </div>
          {report.significantCrises.length === 0 ? (
            <p className="text-xs text-[#D8BED2]">
              No major crises reported.
            </p>
          ) : (
            <ul className="divide-y divide-[#F5DB83]/14">
              {report.significantCrises.map((crisis) => (
                <li key={crisis.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#FFF9F5]">{crisis.title}</span>
                    <span className="font-[var(--font-mono)] text-[11px] text-[#F4D9DC]">
                      Day {crisis.day}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#D8BED2]">
                    {crisis.severity} · {crisis.resolutionStatus}
                  </div>
                  {crisis.impactSummary && (
                    <p className="mt-1 leading-relaxed text-[#E4CEE0]">
                      {crisis.impactSummary}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Important AI Decisions & Actual Outcomes */}
        <div className="rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/50 p-4">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#F4D9DC]">Key AI Decisions &amp; Actual Impact</span>
            <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#D8BED2]">
              {report.importantDecisions.length}
            </span>
          </div>
          {report.importantDecisions.length === 0 ? (
            <p className="text-xs text-[#D8BED2]">
              No key AI decision outcomes reported.
            </p>
          ) : (
            <ul className="divide-y divide-[#F5DB83]/14">
              {report.importantDecisions.map((decision) => (
                <li key={decision.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#FFF9F5]">
                      {decision.actionTitle}
                    </span>
                    <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
                      Day {decision.day}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#F4D9DC]">
                    Result: {decision.actualOutcome ?? 'Not recorded'}
                  </div>
                  {decision.resourceEffectSummary && (
                    <p className="mt-1 leading-relaxed text-[#E4CEE0]">
                      {decision.resourceEffectSummary}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
