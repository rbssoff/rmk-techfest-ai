import type { ReactNode } from 'react';

interface SimulationMetricCardProps {
  label: string;
  category: string;
  value: string;
  isPlaceholder?: boolean;
  icon: ReactNode;
  surfaceVariant?: 'plum' | 'mauve' | 'champagne';
  accentLineClass?: string;
  footerText: string;
  children: ReactNode;
}

const SURFACE_VARIANT_CLASSES: Record<
  NonNullable<SimulationMetricCardProps['surfaceVariant']>,
  string
> = {
  plum: 'glass-plum border-[#F5DB83]/44 hover:border-[#F5DB83]/78',
  mauve: 'glass-mauve border-[#F5DB83]/44 hover:border-[#F5DB83]/78',
  champagne: 'glass-champagne border-[#F5DB83]/48 hover:border-[#F5DB83]/82',
};

export function SimulationMetricCard({
  label,
  category,
  value,
  isPlaceholder = false,
  icon,
  surfaceVariant = 'plum',
  accentLineClass = 'from-[#B98DAA]/55 via-[#F5DB83]/92 to-[#B98DAA]/55',
  footerText,
  children,
}: SimulationMetricCardProps) {
  return (
    <article
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_42px_-12px_rgba(30,9,42,0.62),0_0_28px_-6px_rgba(245,219,131,0.28)] ${SURFACE_VARIANT_CLASSES[surfaceVariant]}`}
    >
      {/* Thin champagne-gold illuminated top filament */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r opacity-95 ${accentLineClass}`}
      />

      {/* Soft ambient champagne & blush corner reflections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.13),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_55%)]"
      />

      {/* Card Header: Label + Icon Medallion */}
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <span className="font-[var(--font-mono)] text-[11px] font-medium text-[#EFE0EC]">
            {category}
          </span>
          <h3 className="mt-0.5 font-[var(--font-sans)] text-[13px] font-semibold tracking-[0.02em] text-[#FFF9F5]">
            {label}
          </h3>
        </div>

        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F5DB83]/45 bg-[#240D32]/50 text-[#F5DB83] shadow-[0_0_18px_rgba(245,219,131,0.18)] backdrop-blur-md transition-transform duration-200 group-hover:scale-105"
        >
          {icon}
        </div>
      </div>

      {/* Primary Numeric Display */}
      <div className="relative mt-4">
        <div
          className={`font-[var(--font-display)] text-[2.2rem] leading-[1.08] font-bold tracking-[-0.015em] tabular-nums sm:text-[2.45rem] ${
            isPlaceholder ? 'text-[#F5DB83]' : 'text-[#FFF9F5]'
          }`}
        >
          {value}
        </div>
      </div>

      {/* Visual Indicator / Progress / Countdown Band */}
      <div className="relative mt-4 space-y-2.5">
        {children}

        <div className="border-t border-[#F5DB83]/22 pt-2.5 text-[11px] text-[#E4CEE0]">
          {footerText}
        </div>
      </div>
    </article>
  );
}
