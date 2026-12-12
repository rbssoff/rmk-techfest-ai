import type { AgentCurrentSituation } from '../../types/dashboard';
import { clampPercentage, formatInrAmount } from '../../utils/formatters';

interface CurrentSituationPanelProps {
  situation: AgentCurrentSituation;
  totalDays?: number;
}

export function CurrentSituationPanel({
  situation,
  totalDays = 15,
}: CurrentSituationPanelProps) {
  const crowdHype = clampPercentage(situation.crowdHypePercent);
  const teamEnergy = clampPercentage(situation.teamEnergyPercent);
  const daysRemaining =
    situation.daysRemaining !== null
      ? Math.max(0, Math.min(totalDays, Math.round(situation.daysRemaining)))
      : null;

  const rows = [
    {
      label: 'Current Budget',
      value: formatInrAmount(situation.budgetInr),
      isPlaceholder: situation.budgetInr === null,
      detail: 'How much money is available to run the event',
    },
    {
      label: 'Crowd Hype',
      value: crowdHype !== null ? `${crowdHype}%` : '--%',
      isPlaceholder: crowdHype === null,
      detail: 'How excited people are about the event',
    },
    {
      label: 'Team Energy',
      value: teamEnergy !== null ? `${teamEnergy}%` : '--%',
      isPlaceholder: teamEnergy === null,
      detail: 'How well the organising team is doing',
    },
    {
      label: 'Current Crisis',
      value: situation.currentCrisis ?? 'None right now',
      isPlaceholder: situation.currentCrisis === null,
      detail: 'Event problem happening right now',
    },
    {
      label: 'Days Remaining',
      value: daysRemaining !== null ? `${daysRemaining} / ${totalDays}` : `Day -- / ${totalDays}`,
      isPlaceholder: daysRemaining === null,
      detail: 'How many days are left in the simulation',
    },
  ] as const;

  return (
    <article className="glass-plum group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#F5DB83]/40 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5DB83]/72 lg:col-span-7">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/55 via-[#F5DB83]/90 to-[#B98DAA]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.12),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
            Current Situation
          </h3>
          <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
            What the AI Sees
          </span>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
          The event numbers given to the AI Event Manager before it decides what to do.
        </p>

        <div className="mt-4 divide-y divide-[#F5DB83]/18 border-t border-[#F5DB83]/22">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5"
            >
              <div>
                <div className="text-sm font-medium text-[#FFF9F5]">{row.label}</div>
                <div className="text-[11px] text-[#D8BED2]">{row.detail}</div>
              </div>

              <span
                className={`font-[var(--font-mono)] text-sm font-semibold tabular-nums ${
                  row.isPlaceholder ? 'text-[#F5DB83]/90' : 'text-[#FFF9F5]'
                }`}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
