import { useMemo, useState } from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Clock3, ShieldAlert } from 'lucide-react';
import type { CrisisRecord, CrisisResolutionStatus, CrisisSeverity } from '../../types/dashboard';
import { isActiveCrisis } from '../../utils/crisisStatus';
import { MascotMiniMark } from '../ui/MascotAvatar';

interface CrisisHistoryPanelProps {
  history: readonly CrisisRecord[];
}

type StatusFilter = 'All' | 'Active' | 'Pending' | 'Mitigated' | 'Resolved';

const FILTER_OPTIONS: readonly StatusFilter[] = ['All', 'Active', 'Pending', 'Mitigated', 'Resolved'];

function SeverityCell({ severity }: { severity: CrisisSeverity }) {
  const icon =
    severity === 'Critical' ? (
      <AlertOctagon aria-hidden="true" className="h-3.5 w-3.5 text-[#F4D9DC]" />
    ) : severity === 'High' ? (
      <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 text-[#DF923F]" />
    ) : severity === 'Moderate' ? (
      <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />
    ) : (
      <Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />
    );

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFF9F5]">
      {icon}
      <span>{severity}</span>
    </span>
  );
}

function ResolutionCell({ status }: { status: CrisisResolutionStatus }) {
  const isResolved = status === 'Resolved';
  const isMitigated = status === 'Mitigated';
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-[var(--font-mono)] text-xs font-medium ${
        isResolved ? 'text-[#F5DB83]' : isMitigated ? 'text-[#DF923F]' : 'text-[#F4D9DC]'
      }`}
    >
      {isResolved ? (
        <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
      ) : isMitigated ? (
        <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5" />
      ) : (
        <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
      )}
      <span>{status}</span>
    </span>
  );
}

export function CrisisHistoryPanel({ history }: CrisisHistoryPanelProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const filteredHistory = useMemo(() => {
    if (statusFilter === 'All') {
      return history;
    }
    if (statusFilter === 'Active') {
      return history.filter((entry) => isActiveCrisis(entry.status));
    }
    return history.filter((entry) => entry.status === statusFilter);
  }, [history, statusFilter]);

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/40 p-5 transition-colors duration-200 hover:border-[#F5DB83]/70">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/50 via-[#F5DB83]/90 to-[#B98DAA]/50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.11),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.08),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Past Crises
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              A timeline of problems created by the Crisis Generator, what they affected, and how they ended.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            {history.length > 0 && (
              <div
                role="group"
                aria-label="Filter crisis history by status"
                className="flex items-center gap-1 rounded-xl border border-[#F5DB83]/25 bg-[#240D32]/55 p-1"
              >
                {FILTER_OPTIONS.map((option) => {
                  const isActive = statusFilter === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setStatusFilter(option)}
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
            )}

            <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83] whitespace-nowrap">
              {history.length === 1 ? '1 event' : `${history.length} events`}
            </span>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center gap-2.5 rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/48 px-4 py-6 text-center sm:flex-row sm:text-left">
            <MascotMiniMark className="h-7 w-7 shrink-0" />
            <div className="text-xs leading-relaxed text-[#E4CEE0]">
              <span className="font-semibold text-[#F5DB83]">No crises recorded yet.</span>{' '}
              Random problems created during the 15-day simulation will appear here with how serious they were and how they were solved.
            </div>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/48 px-4 py-5 text-center text-xs text-[#E4CEE0]">
            No crises match the <span className="font-semibold text-[#F5DB83]">{statusFilter}</span> filter.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto border-t border-[#F5DB83]/22 pt-2">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#F5DB83]/18 text-xs font-medium text-[#D8BED2]">
                  <th className="py-2 pr-4 font-medium whitespace-nowrap">Day</th>
                  <th className="py-2 pr-4 font-medium">Crisis Name</th>
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 pr-4 font-medium">How Serious</th>
                  <th className="py-2 pr-4 font-medium">What Was Affected</th>
                  <th className="py-2 text-right font-medium whitespace-nowrap">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5DB83]/15">
                {filteredHistory.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-4 font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#F5DB83] whitespace-nowrap">
                      Day {entry.simulationDay}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-semibold text-[#FFF9F5] sm:text-sm">
                      {entry.title}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-[#EFE0EC]">
                      {entry.category}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      <SeverityCell severity={entry.severity} />
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-[#E4CEE0]">
                      {entry.affectedResources.length > 0
                        ? entry.affectedResources.join(' · ')
                        : '--'}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <ResolutionCell status={entry.status} />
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
