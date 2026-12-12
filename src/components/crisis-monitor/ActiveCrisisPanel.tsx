import { AlertOctagon, AlertTriangle, CheckCircle2, Clock3, ShieldAlert } from 'lucide-react';
import type { CrisisRecord, CrisisSeverity } from '../../types/dashboard';
import { MascotMiniMark } from '../ui/MascotAvatar';

interface ActiveCrisisPanelProps {
  activeCrises: readonly CrisisRecord[];
  selectedCrisisId: string | null;
  onSelectCrisis: (id: string) => void;
}

function SeverityIndicator({ severity }: { severity: CrisisSeverity }) {
  switch (severity) {
    case 'Critical':
      return <AlertOctagon aria-hidden="true" className="h-3.5 w-3.5 text-[#F4D9DC]" />;
    case 'High':
      return <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 text-[#DF923F]" />;
    case 'Moderate':
      return <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />;
    default:
      return <Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />;
  }
}

export function ActiveCrisisPanel({
  activeCrises,
  selectedCrisisId,
  onSelectCrisis,
}: ActiveCrisisPanelProps) {
  const focusedCrisis =
    activeCrises.find((crisis) => crisis.id === selectedCrisisId) ?? activeCrises[0] ?? null;

  return (
    <article className="glass-plum group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#F5DB83]/44 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5DB83]/75 lg:col-span-7">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#DF923F]/65 via-[#F5DB83] to-[#B98DAA]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.13),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_55%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
            Active Crisis
          </h3>
          <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83]">
            {activeCrises.length === 0
              ? 'None · 0 active'
              : `${activeCrises.length} active ${activeCrises.length === 1 ? 'crisis' : 'crises'}`}
          </span>
        </div>

        {/* Read-only switcher when backend dispatches multiple simultaneous crises */}
        {activeCrises.length > 1 && (
          <div
            role="tablist"
            aria-label="Inspect active crisis records"
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {activeCrises.map((crisis, idx) => {
              const isSelected = focusedCrisis?.id === crisis.id;
              return (
                <button
                  key={crisis.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCrisis(crisis.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'border-[#F5DB83]/70 bg-[#F5DB83]/18 text-[#F5DB83]'
                      : 'border-[#F5DB83]/20 bg-[#240D32]/50 text-[#E4CEE0] hover:border-[#F5DB83]/45 hover:text-[#FFF9F5]'
                  }`}
                >
                  #{idx + 1} · {crisis.title}
                </button>
              );
            })}
          </div>
        )}

        {!focusedCrisis ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3.5 rounded-xl border border-[#F5DB83]/24 bg-[#240D32]/48 p-4">
              <MascotMiniMark className="mt-0.5 h-8 w-8 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="font-[var(--font-display)] text-lg font-bold text-[#F5DB83]">
                  No Active Crisis Right Now
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
                  Everything is running smoothly. Random problems created by the Crisis Generator will appear here automatically so you can see what went wrong and how serious it is.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[#F5DB83]/20 pt-3.5 text-xs sm:grid-cols-4">
              <div>
                <div className="text-[#D8BED2]">Type</div>
                <div className="mt-0.5 font-[var(--font-mono)] text-[#FFF9F5]">--</div>
              </div>
              <div>
                <div className="text-[#D8BED2]">How Serious</div>
                <div className="mt-0.5 font-[var(--font-mono)] text-[#FFF9F5]">--</div>
              </div>
              <div>
                <div className="text-[#D8BED2]">Day</div>
                <div className="mt-0.5 font-[var(--font-mono)] tabular-nums text-[#FFF9F5]">
                  Day --
                </div>
              </div>
              <div>
                <div className="text-[#D8BED2]">Status</div>
                <div className="mt-0.5 inline-flex items-center gap-1 font-[var(--font-mono)] text-[#F5DB83]">
                  <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>All Clear</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-[#F5DB83]/32 bg-[#240D32]/52 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#E4CEE0]">
                <span>{focusedCrisis.category}</span>
                <span className="font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                  Day {focusedCrisis.simulationDay}
                </span>
              </div>

              <h4 className="mt-1.5 font-[var(--font-display)] text-xl font-bold leading-snug text-[#FFF9F5] sm:text-[1.4rem]">
                {focusedCrisis.title}
              </h4>

              <p className="mt-2 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
                {focusedCrisis.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[#F5DB83]/20 pt-3.5 text-xs sm:grid-cols-4">
              <div>
                <div className="text-[#D8BED2]">Type</div>
                <div className="mt-0.5 font-medium text-[#FFF9F5]">{focusedCrisis.category}</div>
              </div>
              <div>
                <div className="text-[#D8BED2]">How Serious</div>
                <div className="mt-0.5 inline-flex items-center gap-1.5 font-semibold text-[#F5DB83]">
                  <SeverityIndicator severity={focusedCrisis.severity} />
                  <span>{focusedCrisis.severity}</span>
                </div>
              </div>
              <div>
                <div className="text-[#D8BED2]">Day</div>
                <div className="mt-0.5 font-[var(--font-mono)] tabular-nums text-[#FFF9F5]">
                  Day {focusedCrisis.simulationDay}
                </div>
              </div>
              <div>
                <div className="text-[#D8BED2]">Status</div>
                <div className="mt-0.5 font-[var(--font-mono)] font-semibold text-[#F5DB83]">
                  {focusedCrisis.status}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="relative mt-4 border-t border-[#F5DB83]/18 pt-3 text-[11px] text-[#D8BED2]">
        View only · Crises are created automatically by the Crisis Generator.
      </div>
    </article>
  );
}
