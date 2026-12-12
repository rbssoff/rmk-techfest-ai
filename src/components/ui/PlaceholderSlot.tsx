import type { ReactNode } from 'react';

interface PlaceholderSlotProps {
  title: string;
  slotKind: string;
  description: string;
  surfaceTint?: 'default' | 'blush' | 'champagne';
  accentBar?: 'plum' | 'amber' | 'mauve' | 'champagne' | 'none';
  className?: string;
  children?: ReactNode;
}

const SURFACE_STYLES: Record<NonNullable<PlaceholderSlotProps['surfaceTint']>, string> = {
  default:
    'glass-plum border-[#F5DB83]/40 hover:border-[#F5DB83]/72',
  blush:
    'glass-mauve border-[#F4D9DC]/45 hover:border-[#F5DB83]/72',
  champagne:
    'glass-champagne border-[#F5DB83]/50 hover:border-[#F5DB83]/82',
};

const TOP_ACCENT_STYLES: Record<NonNullable<PlaceholderSlotProps['accentBar']>, string> = {
  none: '',
  plum: 'bg-gradient-to-r from-[#B98DAA]/50 via-[#F5DB83]/88 to-[#B98DAA]/50',
  amber: 'bg-gradient-to-r from-[#DF923F]/65 via-[#F5DB83] to-[#DF923F]/65',
  mauve: 'bg-gradient-to-r from-[#F4D9DC]/65 via-[#B98DAA] to-[#F5DB83]/75',
  champagne: 'bg-gradient-to-r from-[#F5DB83]/55 via-[#FFF9F5]/90 to-[#F5DB83]/55',
};

export function PlaceholderSlot({
  title,
  slotKind,
  description,
  surfaceTint = 'default',
  accentBar = 'none',
  className = '',
  children,
}: PlaceholderSlotProps) {
  return (
    <div
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 ${SURFACE_STYLES[surfaceTint]} ${className}`}
    >
      {/* Thin champagne-gold illuminated top filament */}
      {accentBar !== 'none' && (
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-[1.5px] opacity-90 ${TOP_ACCENT_STYLES[accentBar]}`}
        />
      )}

      {/* Soft ambient champagne & blush corner reflections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.12),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.10),transparent_52%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[1.125rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
            {title}
          </h3>
          <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
            {slotKind}
          </span>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
          {description}
        </p>
      </div>

      {children && <div className="relative mt-4">{children}</div>}
    </div>
  );
}
