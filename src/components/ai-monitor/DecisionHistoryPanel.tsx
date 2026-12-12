import type { AgentDecisionHistoryEntry } from '../../types/dashboard';
import { MascotMiniMark } from '../ui/MascotAvatar';

interface DecisionHistoryPanelProps {
  history: readonly AgentDecisionHistoryEntry[];
}

export function DecisionHistoryPanel({ history }: DecisionHistoryPanelProps) {
  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/40 p-5 transition-all duration-200 hover:border-[#F5DB83]/70">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/50 via-[#F5DB83]/90 to-[#B98DAA]/50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.11),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.08),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Past AI Decisions
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              A day-by-day list of what the AI Event Manager chose on earlier days.
            </p>
          </div>
          <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83]">
            {history.length === 1 ? '1 decision' : `${history.length} decisions`}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-xl border border-[#F5DB83]/22 bg-[#240D32]/48 px-4 py-6 text-center sm:flex-row sm:text-left">
            <MascotMiniMark className="h-7 w-7 shrink-0" />
            <div className="text-xs leading-relaxed text-[#E4CEE0]">
              <span className="font-semibold text-[#F5DB83]">No past decisions yet.</span>{' '}
              Each day&apos;s problem and the AI&apos;s chosen action will appear here once the simulation starts running.
            </div>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto border-t border-[#F5DB83]/22 pt-2">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#F5DB83]/18 text-xs font-medium text-[#D8BED2]">
                  <th className="py-2 pr-4 font-medium whitespace-nowrap">Day</th>
                  <th className="py-2 pr-4 font-medium">Problem</th>
                  <th className="py-2 font-medium">Chosen Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5DB83]/15">
                {history.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-4 font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#F5DB83] whitespace-nowrap">
                      Day {entry.day}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-[#EFE0EC] sm:text-sm">
                      {entry.crisis}
                    </td>
                    <td className="py-2.5 text-xs font-medium text-[#FFF9F5] sm:text-sm">
                      {entry.selectedAction}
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
