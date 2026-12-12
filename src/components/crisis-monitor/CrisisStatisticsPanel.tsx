import type { CrisisStatisticsSummary } from '../../types/dashboard';

interface CrisisStatisticsPanelProps {
  statistics: CrisisStatisticsSummary;
}

export function CrisisStatisticsPanel({ statistics }: CrisisStatisticsPanelProps) {
  const counters = [
    {
      label: 'Total Crises Created',
      value: statistics.totalGenerated,
      note: 'All problems that happened so far',
    },
    {
      label: 'Crises Solved',
      value: statistics.resolvedCount,
      note: 'Problems fully fixed',
    },
    {
      label: 'Crises Mitigated',
      value: statistics.mitigatedCount ?? null,
      note: 'Contained, some damage remains',
    },
    {
      label: 'Active Crises',
      value: statistics.activeCount,
      note: 'Problems happening right now',
    },
    {
      label: 'Waiting Crises',
      value: statistics.pendingCount,
      note: 'Problems lined up next',
    },
  ] as const;

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/42 transition-colors duration-200 hover:border-[#F5DB83]/72">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#B98DAA]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.11),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.08),transparent_52%)]"
      />

      <div className="relative flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F5DB83]/20 px-5 py-3.5">
        <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
          Crisis Numbers
        </h3>
        <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
          Crisis Management Count
        </span>
      </div>

      <div className="relative grid grid-cols-2 divide-x divide-y divide-[#F5DB83]/18 lg:grid-cols-5 lg:divide-y-0">
        {counters.map((item) => (
          <div key={item.label} className="p-4 sm:p-5">
            <div className="text-xs font-medium text-[#EFE0EC]">{item.label}</div>
            <div className="mt-1.5 font-[var(--font-display)] text-[2rem] leading-none font-bold tabular-nums text-[#F5DB83]">
              {item.value !== null ? item.value : '--'}
            </div>
            <div className="mt-1.5 text-[11px] text-[#D8BED2]">{item.note}</div>
          </div>
        ))}
      </div>
    </article>
  );
}
