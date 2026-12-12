import {
  Activity,
  Bot,
  CalendarClock,
  Flame,
  LayoutDashboard,
  SlidersHorizontal,
} from 'lucide-react';
import type { DashboardSectionMeta, SectionId } from '../../types/dashboard';

interface SideNavProps {
  sections: readonly DashboardSectionMeta[];
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
}

function SectionNavIcon({
  id,
  isActive,
}: {
  id: SectionId;
  isActive: boolean;
}) {
  const className = `h-4 w-4 shrink-0 ${
    isActive ? 'text-[#F5DB83]' : 'text-[#B98DAA]'
  }`;

  switch (id) {
    case 'overview':
      return <LayoutDashboard aria-hidden="true" className={className} />;
    case 'ai-monitor':
      return <Bot aria-hidden="true" className={className} />;
    case 'crises':
      return <Flame aria-hidden="true" className={className} />;
    case 'timeline':
      return <CalendarClock aria-hidden="true" className={className} />;
    case 'analytics':
      return <Activity aria-hidden="true" className={className} />;
    case 'controls':
    default:
      return <SlidersHorizontal aria-hidden="true" className={className} />;
  }
}

export function SideNav({
  sections,
  activeSection,
  onSelectSection,
}: SideNavProps) {
  return (
    <aside
      aria-label="Dashboard sections"
      className="hidden md:block w-56 shrink-0 lg:w-60"
    >
      <nav className="glass-plum sticky top-28 overflow-hidden rounded-2xl border border-[#F5DB83]/40 p-3">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#B98DAA]/45 via-[#F5DB83]/90 to-[#B98DAA]/45"
        />

        <div className="mb-2.5 flex items-center justify-between px-2 pt-0.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E4CEE0]">
            Navigation
          </span>
          <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#F5DB83]">
            {sections.length}
          </span>
        </div>

        <ul className="flex flex-col gap-1.5">
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectSection(section.id);
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'border-[#F5DB83]/65 bg-gradient-to-r from-[#8E529B]/55 to-[#DF923F]/28 text-[#F5DB83] shadow-[0_0_16px_rgba(245,219,131,0.20)]'
                      : 'border-transparent text-[#EFE0EC] hover:border-[#F5DB83]/25 hover:bg-white/[0.08] hover:text-[#FFF9F5]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <SectionNavIcon id={section.id} isActive={isActive} />
                    <span className="truncate">{section.navLabel}</span>
                  </span>
                  <span
                    className={`font-[var(--font-mono)] text-[11px] tabular-nums shrink-0 ${
                      isActive ? 'text-[#DF923F]' : 'text-[#B98DAA]'
                    }`}
                  >
                    {section.index}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
