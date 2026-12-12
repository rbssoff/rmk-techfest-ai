import type { ReactNode } from 'react';
import type { SimulationLifecycleController } from '../../hooks/useSimulationLifecycle';
import type { DashboardSectionMeta, SectionId, SimulationStatusInfo } from '../../types/dashboard';
import { PearlescentBackdrop } from '../ui/PearlescentBackdrop';
import { SideNav } from './SideNav';
import { TopNav } from './TopNav';
import type { NotificationController } from '../../hooks/useNotifications';

interface DashboardShellProps {
  sections: readonly DashboardSectionMeta[];
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  simulationStatus: SimulationStatusInfo;
  lifecycleController: SimulationLifecycleController;
  isMockMode?: boolean;
  children: ReactNode;
  notifications?: NotificationController;
}

export function DashboardShell({
  sections,
  activeSection,
  onSelectSection,
  simulationStatus,
  lifecycleController,
  isMockMode = false,
  children,
  notifications,
}: DashboardShellProps) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <PearlescentBackdrop />

      <TopNav
        sections={sections}
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        simulationStatus={simulationStatus}
        lifecycleController={lifecycleController}
        isMockMode={isMockMode}
        notifications={notifications}
      />

      <div className="mx-auto flex w-full max-w-[1480px] flex-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:gap-8 lg:px-8">
        <SideNav
          sections={sections}
          activeSection={activeSection}
          onSelectSection={onSelectSection}
        />
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <footer className="border-t border-[#F5DB83]/28 bg-[#321442]/68 text-[#EFE0EC] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-[var(--font-display)] font-semibold text-[#F5DB83]">
              RMK TECHFEST
            </span>
            <span aria-hidden="true" className="text-[#B98DAA]">
              ·
            </span>
            <span>15-Day College Tech Fest Budget &amp; Event Simulation</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  onSelectSection(section.id);
                }}
                className="transition-colors hover:text-[#F5DB83] whitespace-nowrap"
              >
                {section.navLabel}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
