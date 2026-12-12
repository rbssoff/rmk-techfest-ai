import type { NotificationController } from '../../hooks/useNotifications';
import { NotificationCenter } from '../ui/NotificationCenter';
import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CirclePause,
  Info,
  Menu,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type { SimulationLifecycleController } from '../../hooks/useSimulationLifecycle';
import type {
  DashboardSectionMeta,
  SectionId,
  SimulationLifecycleStatus,
  SimulationStatusInfo,
} from '../../types/dashboard';
import { MascotMiniMark } from '../ui/MascotAvatar';

interface TopNavProps {
  sections: readonly DashboardSectionMeta[];
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  simulationStatus: SimulationStatusInfo;
  lifecycleController: SimulationLifecycleController;
  isMockMode?: boolean;
  notifications?: NotificationController;
}

function HeaderStatusIcon({ status }: { status: SimulationLifecycleStatus }) {
  switch (status) {
    case 'Running':
      return <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />;
    case 'Paused':
      return <CirclePause aria-hidden="true" className="h-3.5 w-3.5 text-[#F4D9DC]" />;
    case 'Completed':
      return <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />;
    case 'Failed':
      return <XCircle aria-hidden="true" className="h-3.5 w-3.5 text-[#DF923F]" />;
    case 'Ready':
    default:
      return <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />;
  }
}

export function TopNav({
  sections,
  activeSection,
  onSelectSection,
  simulationStatus,
  lifecycleController,
  isMockMode = false,
  notifications,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    lifecycle,
    pendingAction,
    confirmingReset,
    availability,
    requestStart,
    requestPause,
    requestResume,
    requestResetConfirmation,
    cancelResetConfirmation,
    confirmReset,
    dismissFeedback,
  } = lifecycleController;

  const safeTotal = lifecycle.totalDays > 0 ? lifecycle.totalDays : 15;
  const clampedDay =
    lifecycle.currentDay !== null
      ? Math.max(0, Math.min(safeTotal, Math.round(lifecycle.currentDay)))
      : null;

  const progressPercent =
    lifecycle.status === 'Completed'
      ? 100
      : clampedDay !== null
        ? Math.round(((safeTotal - clampedDay) / safeTotal) * 100)
        : 0;

  const dayLabel =
    clampedDay !== null ? `Day ${clampedDay} of ${safeTotal}` : `Day -- of ${safeTotal}`;

  const handleNavClick = (id: SectionId) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5DB83]/35 bg-[#321442]/74 backdrop-blur-xl shadow-[0_6px_28px_-10px_rgba(24,7,36,0.58)]">
      {/* Row 1: Brand and Mascot Status */}
      <div className="mx-auto flex h-12 max-w-[1480px] items-center justify-between gap-4 px-4 sm:h-14 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Primary Brand Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#overview"
            onClick={(event) => {
              event.preventDefault();
              handleNavClick('overview');
            }}
            className="font-[var(--font-display)] text-lg font-bold tracking-[0.015em] text-[#FFF9F5] transition-colors hover:text-[#F5DB83] whitespace-nowrap shrink-0 sm:text-[1.3rem]"
          >
            RMK <span className="text-[#F5DB83]">TECHFEST</span>
          </a>

          {isMockMode && (
            <span
              title="Temporary demonstration mode using sample data while the Python AI server is offline"
              className="inline-flex items-center rounded-lg border border-[#DF923F]/60 bg-[#DF923F]/18 px-2 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider text-[#F5DB83] whitespace-nowrap shrink-0"
            >
              DEMO / MOCK DATA
            </span>
          )}
        </div>

        {/* Zone 2: Mascot Identity + Live Simulation Summary + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {notifications && <NotificationCenter controller={notifications} />}
          <div
            aria-label={`Simulation status: ${lifecycle.status}, ${dayLabel}`}
            title={simulationStatus.detail}
            className="flex items-center gap-2 rounded-xl border border-[#F5DB83]/35 bg-[#240D32]/55 px-2.5 py-1 text-xs whitespace-nowrap shrink-0 shadow-[0_0_14px_rgba(245,219,131,0.10)] sm:px-3"
          >
            <MascotMiniMark className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            <span className="font-semibold text-[#F5DB83]">{lifecycle.status}</span>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-section-nav"
            aria-label={mobileMenuOpen ? 'Close section menu' : 'Open section menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#F5DB83]/38 bg-[#240D32]/60 text-[#F5DB83] transition-colors hover:border-[#F5DB83]/70 md:hidden shrink-0"
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Menu aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Compact Sticky Simulation Controls Strip */}
      <div className="border-t border-[#F5DB83]/20 bg-[#240D32]/46">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-1.5 sm:px-6 lg:px-8">
          {/* Status + Day out of 15 + Compact Progress Indicator */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:gap-3.5">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#FFF9F5] whitespace-nowrap">
              <HeaderStatusIcon status={lifecycle.status} />
              <span>{lifecycle.status}</span>
            </span>

            <span aria-hidden="true" className="text-[#B98DAA]/60">
              ·
            </span>

            <span className="font-[var(--font-mono)] text-[11px] font-medium tabular-nums text-[#F5DB83] whitespace-nowrap sm:text-xs">
              {dayLabel}
            </span>

            <div className="flex items-center gap-2">
              <div
                role="progressbar"
                aria-label="Header simulation progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
                className="h-1.5 w-16 overflow-hidden rounded-full border border-[#F5DB83]/30 bg-[#240D32]/75 sm:w-24"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${lifecycle.status === 'Failed'
                    ? 'bg-gradient-to-r from-[#B98DAA] to-[#DF923F]'
                    : 'bg-gradient-to-r from-[#B98DAA] via-[#F4D9DC] to-[#F5DB83]'
                    }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-[#E4CEE0]">
                {progressPercent}%
              </span>
            </div>
          </div>

          {/* Synchronized Lifecycle Controls (Start, Pause, Resume, Reset) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={requestStart}
              disabled={!availability.canStart}
              aria-busy={pendingAction === 'start'}
              className="inline-flex items-center gap-1 rounded-lg border border-[#F5DB83]/75 bg-gradient-to-r from-[#F5DB83] to-[#DF923F] px-2.5 py-1 text-[11px] font-semibold text-[#240D32] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:border-[#F5DB83]/18 disabled:from-[#3B174F]/55 disabled:to-[#3B174F]/55 disabled:text-[#D8BED2]/50 whitespace-nowrap shrink-0 sm:px-3"
            >
              <Play aria-hidden="true" className="h-3 w-3" />
              <span>{pendingAction === 'start' ? 'Starting...' : 'Start'}</span>
            </button>

            <button
              type="button"
              onClick={requestPause}
              disabled={!availability.canPause}
              aria-busy={pendingAction === 'pause'}
              className="inline-flex items-center gap-1 rounded-lg border border-[#F5DB83]/42 bg-[#240D32]/65 px-2.5 py-1 text-[11px] font-medium text-[#FFF9F5] transition-colors hover:border-[#F5DB83] hover:text-[#F5DB83] disabled:cursor-not-allowed disabled:border-[#F5DB83]/16 disabled:text-[#D8BED2]/45 whitespace-nowrap shrink-0 sm:px-3"
            >
              <Pause aria-hidden="true" className="h-3 w-3" />
              <span>{pendingAction === 'pause' ? 'Pausing...' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={requestResume}
              disabled={!availability.canResume}
              aria-busy={pendingAction === 'resume'}
              className="inline-flex items-center gap-1 rounded-lg border border-[#F5DB83]/42 bg-[#240D32]/65 px-2.5 py-1 text-[11px] font-medium text-[#FFF9F5] transition-colors hover:border-[#F5DB83] hover:text-[#F5DB83] disabled:cursor-not-allowed disabled:border-[#F5DB83]/16 disabled:text-[#D8BED2]/45 whitespace-nowrap shrink-0 sm:px-3"
            >
              <Play aria-hidden="true" className="h-3 w-3" />
              <span>{pendingAction === 'resume' ? 'Resuming...' : 'Resume'}</span>
            </button>

            <button
              type="button"
              onClick={requestResetConfirmation}
              disabled={!availability.canReset || confirmingReset}
              aria-busy={pendingAction === 'reset'}
              className="inline-flex items-center gap-1 rounded-lg border border-[#F4D9DC]/38 bg-[#240D32]/65 px-2.5 py-1 text-[11px] font-medium text-[#F4D9DC] transition-colors hover:border-[#F4D9DC] hover:text-[#FFF9F5] disabled:cursor-not-allowed disabled:border-[#F5DB83]/16 disabled:text-[#D8BED2]/45 whitespace-nowrap shrink-0 sm:px-3"
            >
              <RotateCcw aria-hidden="true" className="h-3 w-3" />
              <span>{pendingAction === 'reset' ? 'Resetting...' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Inline Reset Confirmation or Control Feedback inside Sticky Header */}
        {confirmingReset ? (
          <div className="border-t border-[#DF923F]/45 bg-[#3B174F]/88">
            <div
              role="alertdialog"
              aria-label="Confirm simulation reset from header"
              className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8"
            >
              <span className="inline-flex items-center gap-1.5 text-[#FFF9F5]">
                <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#DF923F]" />
                <span>Reset the 15-day simulation and clear current progress?</span>
              </span>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={confirmReset}
                  className="rounded-lg border border-[#DF923F] bg-[#DF923F] px-3 py-1 text-[11px] font-semibold text-[#240D32] transition-opacity hover:opacity-90 whitespace-nowrap"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={cancelResetConfirmation}
                  className="rounded-lg border border-[#F5DB83]/35 bg-[#240D32]/70 px-3 py-1 text-[11px] font-medium text-[#EFE0EC] transition-colors hover:text-[#FFF9F5] whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : (
          lifecycle.lastFeedback && (
            <div className="border-t border-[#F5DB83]/22 bg-[#2B103B]/85">
              <div
                role="status"
                aria-live="polite"
                className="mx-auto flex max-w-[1480px] items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6 lg:px-8"
              >
                <span
                  className={`inline-flex items-center gap-1.5 ${lifecycle.feedbackTone === 'error'
                    ? 'text-[#F4D9DC]'
                    : lifecycle.feedbackTone === 'warning'
                      ? 'text-[#F5DB83]'
                      : 'text-[#FFF9F5]'
                    }`}
                >
                  {lifecycle.feedbackTone === 'error' ? (
                    <ShieldAlert
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[#DF923F]"
                    />
                  ) : (
                    <Info aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#F5DB83]" />
                  )}
                  <span>{lifecycle.lastFeedback}</span>
                </span>

                <button
                  type="button"
                  onClick={dismissFeedback}
                  aria-label="Dismiss header message"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#D8BED2] transition-colors hover:bg-white/[0.08] hover:text-[#FFF9F5]"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {/* Collapsible Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-section-nav"
          aria-label="Mobile section navigation"
          className="border-t border-[#F5DB83]/22 bg-[#2C113C]/94 px-4 py-3 backdrop-blur-xl md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {sections.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      handleNavClick(section.id);
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[42px] items-center justify-between rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${isActive
                      ? 'border-[#F5DB83]/55 bg-[#8E529B]/40 text-[#F5DB83]'
                      : 'border-transparent text-[#EFE0EC] hover:bg-white/[0.06] hover:text-[#FFF9F5]'
                      }`}
                  >
                    <span className="whitespace-nowrap">{section.navLabel}</span>
                    <span
                      className={`font-[var(--font-mono)] text-xs tabular-nums ${isActive ? 'text-[#DF923F]' : 'text-[#B98DAA]'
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
      )}
    </header>
  );
}
