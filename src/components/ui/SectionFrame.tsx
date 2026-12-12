import type { ReactNode } from 'react';
import type { DashboardSectionMeta } from '../../types/dashboard';

interface SectionFrameProps {
  meta: DashboardSectionMeta;
  isFirst?: boolean;
  hideIntro?: boolean;
  aside?: ReactNode;
  children: ReactNode;
}

const ACCENT_MARKER_CLASS: Record<DashboardSectionMeta['accentTone'], string> = {
  champagne: 'bg-[#F5DB83] shadow-[0_0_10px_rgba(245,219,131,0.85)]',
  amber: 'bg-[#DF923F] shadow-[0_0_10px_rgba(223,146,63,0.75)]',
  mauve: 'bg-[#B98DAA] shadow-[0_0_8px_rgba(185,141,170,0.65)]',
  plum: 'bg-[#F5DB83] shadow-[0_0_8px_rgba(245,219,131,0.65)]',
  blush: 'bg-[#F4D9DC] shadow-[0_0_8px_rgba(244,217,220,0.7)]',
};

export function SectionFrame({
  meta,
  isFirst = false,
  hideIntro = false,
  aside,
  children,
}: SectionFrameProps) {
  return (
    <section
      id={meta.id}
      aria-labelledby={`${meta.id}-heading`}
      className={`scroll-mt-32 ${
        isFirst
          ? 'pb-8 sm:pb-10'
          : 'border-t border-[#F5DB83]/28 py-8 sm:py-10'
      }`}
    >
      {!hideIntro && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="[text-shadow:0_2px_14px_rgba(32,10,45,0.72)]">
            <div className="mb-1.5 flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`inline-block h-2.5 w-2.5 rounded-xs ${ACCENT_MARKER_CLASS[meta.accentTone]}`}
              />
              <span className="font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#F5DB83]">
                {meta.index}
              </span>
              <span aria-hidden="true" className="text-[#F4D9DC]/65">
                /
              </span>
              <span className="text-xs font-semibold text-[#F4D9DC]">
                {meta.navLabel}
              </span>
            </div>

            <h2
              id={`${meta.id}-heading`}
              className="font-[var(--font-display)] text-2xl font-bold tracking-[-0.01em] text-[#FFF9F5] sm:text-[1.65rem]"
            >
              {meta.title}
            </h2>

            <p className="mt-1 max-w-2xl text-sm font-medium text-[#EFE0EC]">
              {meta.subtitle}
            </p>
          </div>

          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      )}

      {children}
    </section>
  );
}
