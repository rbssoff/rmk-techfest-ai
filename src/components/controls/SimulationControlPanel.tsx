import {
  AlertTriangle,
  CheckCircle2,
  CirclePause,
  Info,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { SimulationControlAvailability } from '../../hooks/useSimulationLifecycle';
import type {
  SimulationLifecycleAction,
  SimulationLifecycleState,
  SimulationLifecycleStatus,
} from '../../types/dashboard';

interface SimulationControlPanelProps {
  lifecycle: SimulationLifecycleState;
  availability: SimulationControlAvailability;
  pendingAction: SimulationLifecycleAction | null;
  confirmingReset: boolean;
  isMockMode?: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onRequestReset: () => void;
  onConfirmReset: () => void;
  onCancelReset: () => void;
}

function StatusBadgeContent({ status }: { status: SimulationLifecycleStatus }) {
  switch (status) {
    case 'Running':
      return (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#F5DB83]">
          <Sparkles aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />
          <span>Running</span>
        </span>
      );
    case 'Paused':
      return (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4D9DC]">
          <CirclePause aria-hidden="true" className="h-4 w-4 text-[#F4D9DC]" />
          <span>Paused</span>
        </span>
      );
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#F5DB83]">
          <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />
          <span>Completed</span>
        </span>
      );
    case 'Failed':
      return (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4D9DC]">
          <XCircle aria-hidden="true" className="h-4 w-4 text-[#DF923F]" />
          <span>Failed</span>
        </span>
      );
    case 'Ready':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFF9F5]">
          <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[#B98DAA]" />
          <span>Ready</span>
        </span>
      );
  }
}

export function SimulationControlPanel({
  lifecycle,
  availability,
  pendingAction,
  confirmingReset,
  isMockMode = false,
  onStart,
  onPause,
  onResume,
  onRequestReset,
  onConfirmReset,
  onCancelReset,
}: SimulationControlPanelProps) {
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

  return (
    <article className="glass-plum relative overflow-hidden rounded-2xl border border-[#F5DB83]/44 p-5 transition-colors duration-200 hover:border-[#F5DB83]/74">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F4D9DC]/60 via-[#F5DB83]/95 to-[#DF923F]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.13),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.09),transparent_55%)]"
      />

      <div className="relative space-y-5">
        {/* Header: Title + Status & Day Readout */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="font-[var(--font-display)] text-[1.2rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
                Simulation Controls
              </h3>
              {isMockMode && (
                <span className="rounded-lg border border-[#DF923F]/55 bg-[#DF923F]/18 px-2 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider text-[#F5DB83] whitespace-nowrap">
                  DEMO / MOCK DATA
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
              {isMockMode
                ? `Start, pause, resume, or reset the sample ${safeTotal}-day demonstration run while the Python AI server is not connected.`
                : `Start, pause, resume, or reset the ${safeTotal}-day simulation. The AI Event Manager makes its own choices automatically.`}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:shrink-0">
            <div className="rounded-xl border border-[#F5DB83]/26 bg-[#240D32]/56 px-3.5 py-2">
              <div className="text-[11px] text-[#D8BED2]">Simulation Status</div>
              <div className="mt-0.5 text-xs sm:text-sm">
                <StatusBadgeContent status={lifecycle.status} />
              </div>
            </div>

            <div className="rounded-xl border border-[#F5DB83]/26 bg-[#240D32]/56 px-3.5 py-2">
              <div className="text-[11px] text-[#D8BED2]">Current Day</div>
              <div className="mt-0.5 font-[var(--font-display)] text-base leading-tight font-bold tabular-nums text-[#FFF9F5] sm:text-lg">
                {clampedDay !== null ? `Day ${clampedDay}` : 'Day --'}
              </div>
            </div>

            <div className="rounded-xl border border-[#F5DB83]/26 bg-[#240D32]/56 px-3.5 py-2">
              <div className="text-[11px] text-[#D8BED2]">Total Duration</div>
              <div className="mt-0.5 font-[var(--font-display)] text-base leading-tight font-bold tabular-nums text-[#F5DB83] sm:text-lg">
                {safeTotal} Days
              </div>
            </div>
          </div>
        </div>

        {/* Simulation Progress Bar */}
        <div className="space-y-2 border-t border-[#F5DB83]/20 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-[var(--font-mono)] tabular-nums text-[#EFE0EC]">
              Day {safeTotal} → Day 0
            </span>
            <span className="font-[var(--font-mono)] font-semibold tabular-nums text-[#F5DB83]">
              {clampedDay !== null || lifecycle.status === 'Completed'
                ? `${progressPercent}% progress`
                : '0% · Not started'}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Simulation lifecycle progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            className="h-2.5 w-full overflow-hidden rounded-full border border-[#F5DB83]/30 bg-[#240D32]/65"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                lifecycle.status === 'Failed'
                  ? 'bg-gradient-to-r from-[#B98DAA] to-[#DF923F]'
                  : 'bg-gradient-to-r from-[#B98DAA] via-[#F4D9DC] to-[#F5DB83] shadow-[0_0_12px_rgba(245,219,131,0.5)]'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Action Controls Bar */}
        <div className="flex flex-col gap-3 border-t border-[#F5DB83]/20 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onStart}
              disabled={!availability.canStart}
              aria-busy={pendingAction === 'start'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#F5DB83]/75 bg-gradient-to-r from-[#F5DB83] to-[#DF923F] px-4 py-2 text-xs font-semibold text-[#240D32] shadow-[0_6px_18px_rgba(245,219,131,0.22)] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:border-[#F5DB83]/22 disabled:from-[#3B174F]/60 disabled:to-[#3B174F]/60 disabled:text-[#D8BED2]/60 disabled:shadow-none whitespace-nowrap shrink-0"
            >
              <Play aria-hidden="true" className="h-3.5 w-3.5" />
              <span>
                {pendingAction === 'start' ? 'Starting Simulation...' : 'Start Simulation'}
              </span>
            </button>

            <button
              type="button"
              onClick={onPause}
              disabled={!availability.canPause}
              aria-busy={pendingAction === 'pause'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#F5DB83]/45 bg-[#240D32]/65 px-4 py-2 text-xs font-semibold text-[#FFF9F5] transition-colors hover:border-[#F5DB83] hover:text-[#F5DB83] disabled:cursor-not-allowed disabled:border-[#F5DB83]/18 disabled:text-[#D8BED2]/50 whitespace-nowrap shrink-0"
            >
              <Pause aria-hidden="true" className="h-3.5 w-3.5" />
              <span>
                {pendingAction === 'pause' ? 'Pausing...' : 'Pause Simulation'}
              </span>
            </button>

            <button
              type="button"
              onClick={onResume}
              disabled={!availability.canResume}
              aria-busy={pendingAction === 'resume'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#F5DB83]/45 bg-[#240D32]/65 px-4 py-2 text-xs font-semibold text-[#FFF9F5] transition-colors hover:border-[#F5DB83] hover:text-[#F5DB83] disabled:cursor-not-allowed disabled:border-[#F5DB83]/18 disabled:text-[#D8BED2]/50 whitespace-nowrap shrink-0"
            >
              <Play aria-hidden="true" className="h-3.5 w-3.5" />
              <span>
                {pendingAction === 'resume' ? 'Resuming...' : 'Resume Simulation'}
              </span>
            </button>

            <button
              type="button"
              onClick={onRequestReset}
              disabled={!availability.canReset || confirmingReset}
              aria-busy={pendingAction === 'reset'}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#F4D9DC]/40 bg-[#240D32]/65 px-4 py-2 text-xs font-semibold text-[#F4D9DC] transition-colors hover:border-[#F4D9DC] hover:text-[#FFF9F5] disabled:cursor-not-allowed disabled:border-[#F5DB83]/18 disabled:text-[#D8BED2]/50 whitespace-nowrap shrink-0"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>
                {pendingAction === 'reset' ? 'Resetting...' : 'Reset Simulation'}
              </span>
            </button>
          </div>

          <span className="text-[11px] text-[#D8BED2]">
            {lifecycle.status === 'Ready'
              ? 'Ready to begin a new 15-day event simulation.'
              : lifecycle.status === 'Running'
                ? 'Simulation is running. Extra Start clicks are disabled.'
                : lifecycle.status === 'Paused'
                  ? 'Simulation is paused. Click Resume or Reset.'
                  : 'Simulation finished. Click Reset before starting again.'}
          </span>
        </div>

        {/* Inline Two-Step Reset Confirmation */}
        {confirmingReset && (
          <div
            role="alertdialog"
            aria-label="Confirm simulation reset"
            className="flex flex-col gap-3 rounded-xl border border-[#DF923F]/65 bg-[#341547]/80 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#FFF9F5]">
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-[#DF923F]"
              />
              <div>
                <span className="font-semibold text-[#F5DB83]">
                  Reset the simulation?
                </span>{' '}
                This clears the current progress so you can start over from Ready.
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onConfirmReset}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-[#DF923F] bg-[#DF923F] px-3.5 py-1.5 text-xs font-semibold text-[#240D32] transition-opacity hover:opacity-90 whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={onCancelReset}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-[#F5DB83]/35 bg-[#240D32]/65 px-3.5 py-1.5 text-xs font-medium text-[#EFE0EC] transition-colors hover:text-[#FFF9F5] whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Control Action Feedback Banner */}
        {lifecycle.lastFeedback && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
              lifecycle.feedbackTone === 'error'
                ? 'border-[#DF923F]/55 bg-[#240D32]/72 text-[#F4D9DC]'
                : lifecycle.feedbackTone === 'warning'
                  ? 'border-[#F5DB83]/50 bg-[#240D32]/68 text-[#F5DB83]'
                  : lifecycle.feedbackTone === 'success'
                    ? 'border-[#F5DB83]/55 bg-[#240D32]/68 text-[#FFF9F5]'
                    : 'border-[#F5DB83]/25 bg-[#240D32]/58 text-[#E4CEE0]'
            }`}
          >
            {lifecycle.feedbackTone === 'error' ? (
              <ShieldAlert
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-[#DF923F]"
              />
            ) : (
              <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#F5DB83]" />
            )}
            <span>{lifecycle.lastFeedback}</span>
          </div>
        )}
      </div>
    </article>
  );
}
