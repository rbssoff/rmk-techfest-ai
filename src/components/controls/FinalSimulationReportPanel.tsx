import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileJson,
  FileText,
  Flag,
  Lock,
  XCircle,
} from 'lucide-react';
import type { SimulationLifecycleState } from '../../types/dashboard';
import { downloadSimulationReport } from '../../services/simulationControls';
import { clampPercentage, formatInrAmount } from '../../utils/formatters';
import { MascotAvatar } from '../ui/MascotAvatar';
import { PerformanceSummaryPanel } from './PerformanceSummaryPanel';

interface FinalSimulationReportPanelProps {
  lifecycle: SimulationLifecycleState;
  isMockMode?: boolean;
}

export function FinalSimulationReportPanel({
  lifecycle,
  isMockMode = false,
}: FinalSimulationReportPanelProps) {
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const isEndedByBackend =
    lifecycle.backendConfirmedEnded &&
    (lifecycle.status === 'Completed' || lifecycle.status === 'Failed') &&
    lifecycle.finalReport !== null;

  const report = isEndedByBackend ? lifecycle.finalReport : null;

  const handleExport = (format: 'json' | 'txt') => {
    if (!report) {
      return;
    }
    const ok = downloadSimulationReport(report, format);
    setExportFeedback(
      ok
        ? `Exported final simulation report as ${format.toUpperCase()}.`
        : 'Unable to export simulation report in this browser session.'
    );
  };

  return (
    <article className="glass-mauve relative overflow-hidden rounded-2xl border border-[#F5DB83]/44 p-5 transition-colors duration-200 hover:border-[#F5DB83]/74">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/65 via-[#F5DB83]/95 to-[#F4D9DC]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,219,131,0.13),transparent_52%),radial-gradient(circle_at_bottom_left,rgba(185,141,170,0.10),transparent_55%)]"
      />

      <div className="relative space-y-5">
        {/* Header + Report Export Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <MascotAvatar size="sm" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-[var(--font-display)] text-[1.2rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
                  Final Event Report
                </h3>
                {isMockMode && (
                  <span className="rounded-lg border border-[#DF923F]/55 bg-[#DF923F]/18 px-2 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider text-[#F5DB83] whitespace-nowrap">
                    DEMO / MOCK DATA
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
                Full summary of what happened once the 15-day simulation finishes.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              disabled={!report}
              onClick={() => handleExport('txt')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#F5DB83]/45 bg-[#240D32]/62 px-3.5 py-2 text-xs font-medium text-[#FFF9F5] transition-colors hover:border-[#F5DB83] hover:text-[#F5DB83] disabled:cursor-not-allowed disabled:border-[#F5DB83]/18 disabled:text-[#D8BED2]/50 whitespace-nowrap"
            >
              <FileText aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Save Report (.txt)</span>
            </button>

            <button
              type="button"
              disabled={!report}
              onClick={() => handleExport('json')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#F5DB83]/45 bg-[#240D32]/62 px-3.5 py-2 text-xs font-medium text-[#FFF9F5] transition-colors hover:border-[#F5DB83] hover:text-[#F5DB83] disabled:cursor-not-allowed disabled:border-[#F5DB83]/18 disabled:text-[#D8BED2]/50 whitespace-nowrap"
            >
              <FileJson aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Download Data (.json)</span>
            </button>
          </div>
        </div>

        {exportFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-xl border border-[#F5DB83]/35 bg-[#240D32]/60 px-3.5 py-2 text-xs text-[#F5DB83]"
          >
            <Download aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{exportFeedback}</span>
          </div>
        )}

        {/* Empty State before simulation finishes */}
        {!report ? (
          <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/50 px-5 py-8 text-center">
            <div className="mx-auto flex max-w-lg flex-col items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5DB83]/35 bg-[#341547]/70 text-[#F5DB83]">
                <Lock aria-hidden="true" className="h-4 w-4" />
              </div>
              <p className="font-[var(--font-display)] text-lg font-bold text-[#FFF9F5]">
                Final Event Report Ready After Simulation Ends
              </p>
              <p className="text-xs leading-relaxed text-[#E4CEE0] sm:text-sm">
                Current status is{' '}
                <span className="font-semibold text-[#F5DB83]">{lifecycle.status}</span>.
                Once the simulation finishes as Completed or Failed, the full Final Event Report and download buttons will unlock here.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Final Outcome & Day 0 Verification Banner */}
            <div
              className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                report.finalStatus === 'Failed'
                  ? 'border-[#DF923F]/60 bg-[#3B174F]/65'
                  : 'border-[#F5DB83]/50 bg-[#240D32]/60'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {report.finalStatus === 'Completed' ? (
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#F5DB83]"
                  />
                ) : (
                  <XCircle
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#DF923F]"
                  />
                )}
                <div>
                  <div className="text-xs font-semibold text-[#D8BED2]">
                    Final Simulation Status
                  </div>
                  <div className="font-[var(--font-display)] text-xl font-bold text-[#FFF9F5]">
                    {report.finalStatus}
                  </div>
                  {report.failureOrTerminationReason && (
                    <p className="mt-1 text-xs leading-relaxed text-[#F4D9DC]">
                      {report.failureOrTerminationReason}
                    </p>
                  )}
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-xl border border-[#F5DB83]/30 bg-[#240D32]/65 px-3.5 py-2 text-xs self-start sm:self-auto">
                <Flag aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />
                <span className="text-[#D8BED2]">Reached Event Day (Day 0):</span>
                <span
                  className={`font-[var(--font-mono)] font-semibold ${
                    report.reachedDayZero ? 'text-[#F5DB83]' : 'text-[#F4D9DC]'
                  }`}
                >
                  {report.reachedDayZero
                    ? 'Yes · Reached Day 0'
                    : `No · Stopped${
                        report.endedOnDay !== null ? ` on Day ${report.endedOnDay}` : ' early'
                      }`}
                </span>
              </div>
            </div>

            {/* 6 Core End-of-Run Metrics */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
                <div className="text-[11px] text-[#D8BED2]">Final Budget</div>
                <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
                  {formatInrAmount(report.finalBudgetInr)}
                </div>
              </div>

              <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
                <div className="text-[11px] text-[#D8BED2]">Final Crowd Hype</div>
                <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
                  {clampPercentage(report.finalCrowdHypePercent) !== null
                    ? `${clampPercentage(report.finalCrowdHypePercent)}%`
                    : '--%'}
                </div>
              </div>

              <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
                <div className="text-[11px] text-[#D8BED2]">Final Team Energy</div>
                <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
                  {clampPercentage(report.finalTeamEnergyPercent) !== null
                    ? `${clampPercentage(report.finalTeamEnergyPercent)}%`
                    : '--%'}
                </div>
              </div>

              <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
                <div className="text-[11px] text-[#D8BED2]">Total Crises Created</div>
                <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
                  {report.totalCrisesGenerated ?? '--'}
                </div>
              </div>

              <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
                <div className="text-[11px] text-[#D8BED2]">Total Crises Solved</div>
                <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#F5DB83]">
                  {report.totalCrisesResolved ?? '--'}
                </div>
                {(report.totalCrisesMitigated !== undefined ||
                  report.totalCrisesActive !== undefined) && (
                  <div className="mt-1 text-[11px] text-[#D8BED2]">
                    Fully resolved only · {report.totalCrisesMitigated ?? 0} mitigated ·{' '}
                    {report.totalCrisesActive ?? 0} still active
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/52 p-3.5">
                <div className="text-[11px] text-[#D8BED2]">Total AI Decisions Made</div>
                <div className="mt-1 font-[var(--font-display)] text-xl font-bold tabular-nums text-[#FFF9F5]">
                  {report.totalAiDecisionsMade ?? '--'}
                </div>
              </div>
            </div>

            {/* Part 3: Performance Summary */}
            <PerformanceSummaryPanel report={report} />
          </div>
        )}
      </div>
    </article>
  );
}
