import type { CrisisScenarioDescriptor } from '../../types/dashboard';

interface ScenarioSupportPanelProps {
  scenarios: readonly CrisisScenarioDescriptor[];
  expectedCapacity?: number;
}

export function ScenarioSupportPanel({
  scenarios,
  expectedCapacity = 8,
}: ScenarioSupportPanelProps) {
  const slotCount = Math.max(expectedCapacity, 8);
  const hasBackendScenarios = scenarios.length > 0;

  return (
    <article className="glass-mauve relative overflow-hidden rounded-2xl border border-[#F5DB83]/40 p-5 transition-colors duration-200 hover:border-[#F5DB83]/70">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/55 via-[#F5DB83]/90 to-[#B98DAA]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.11),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.08),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
              Crisis Types Supported
            </h3>
            <p className="mt-0.5 text-xs text-[#EFE0EC] sm:text-sm">
              {hasBackendScenarios
                ? `${scenarios.length} event problem types loaded from the Crisis Generator.`
                : `Ready to display ${slotCount}+ different event problems from the Crisis Generator.`}
            </p>
          </div>
          <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83]">
            {hasBackendScenarios ? `${scenarios.length} types` : `${slotCount} crisis slots`}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {hasBackendScenarios
            ? scenarios.map((scenario, idx) => (
                <div
                  key={scenario.id}
                  className="flex flex-col justify-between rounded-xl border border-[#F5DB83]/28 bg-[#240D32]/52 p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                        {scenario.code ?? `SCN-${String(idx + 1).padStart(2, '0')}`}
                      </span>
                      <span className="text-[#E4CEE0]">{scenario.category}</span>
                    </div>
                    <div className="mt-1.5 font-[var(--font-display)] text-sm font-bold text-[#FFF9F5]">
                      {scenario.title}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F5DB83]/18 pt-2 text-[11px]">
                    <span className="text-[#D8BED2]">
                      {scenario.affectedResources.length > 0
                        ? scenario.affectedResources.join(' · ')
                        : scenario.severity}
                    </span>
                    <span className="font-[var(--font-mono)] text-[#F5DB83]">
                      {scenario.status}
                    </span>
                  </div>
                </div>
              ))
            : Array.from({ length: slotCount }, (_, idx) => {
                const slotCode = `SCN-${String(idx + 1).padStart(2, '0')}`;
                return (
                  <div
                    key={slotCode}
                    className="flex flex-col justify-between rounded-xl border border-[#F5DB83]/20 bg-[#240D32]/44 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
                        {slotCode}
                      </span>
                      <span className="font-[var(--font-mono)] text-[#D8BED2]">Ready</span>
                    </div>

                    <div className="mt-2 text-xs font-medium text-[#EFE0EC]">
                      Crisis Slot {String(idx + 1).padStart(2, '0')}
                    </div>

                    <div className="mt-2.5 border-t border-[#F5DB83]/14 pt-2 text-[11px] text-[#D8BED2]">
                      Waiting for simulation start
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </article>
  );
}
