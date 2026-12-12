import { Compass, Sparkles } from 'lucide-react';
import type { AgentDecisionDetail } from '../../types/dashboard';

interface AiDecisionPanelProps {
  decision: AgentDecisionDetail;
  isMockMode?: boolean;
}

export function AiDecisionPanel({
  decision,
  isMockMode = false,
}: AiDecisionPanelProps) {
  const hasDecision =
    decision.selectedAction !== null && decision.selectedAction.trim().length > 0;

  return (
    <article className="glass-champagne group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#F5DB83]/50 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5DB83]/82 lg:col-span-7">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#F5DB83]/55 via-[#FFF9F5]/90 to-[#F5DB83]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,219,131,0.16),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(244,217,220,0.10),transparent_55%)]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[var(--font-display)] text-[1.15rem] font-bold tracking-[-0.005em] text-[#FFF9F5]">
            AI Decision
          </h3>
          <span className="font-[var(--font-mono)] text-[11px] text-[#F5DB83]">
            {isMockMode
              ? 'DEMO / MOCK DATA · Sample AI Decision'
              : 'Chosen Automatically · View only'}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[#E4CEE0]">
          {isMockMode
            ? 'Sample demonstration decision showing how the AI responds (Python AI server not connected).'
            : 'What the AI decided to do and why.'}
        </p>

        {/* Chosen Action (Times New Roman MT) */}
        <div className="mt-4 rounded-xl border border-[#F5DB83]/32 bg-[#240D32]/52 p-4">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#E4CEE0]">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />
            <span>{isMockMode ? 'Sample Action (Demo)' : 'Chosen Action'}</span>
          </div>

          <div
            className={`mt-1.5 font-[var(--font-display)] text-xl font-bold leading-snug tracking-[-0.01em] sm:text-[1.45rem] ${
              hasDecision ? 'text-[#FFF9F5]' : 'text-[#F5DB83]/92'
            }`}
          >
            {hasDecision ? decision.selectedAction : 'No action chosen yet'}
          </div>
        </div>

        {/* Why the AI Chose This */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-[#EFE0EC]">
            Why the AI Chose This
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#E4CEE0] sm:text-sm">
            {decision.explanation ??
              'A short reason explaining why the AI Event Manager picked this action will appear here once a day is played.'}
          </p>
        </div>
      </div>

      {/* Main Goal */}
      <div className="relative mt-4 border-t border-[#F5DB83]/22 pt-3.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F5DB83]">
          <Compass aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>Main Goal</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#EFE0EC] sm:text-sm">
          {decision.intendedObjective ??
            'Waiting for the AI Event Manager to pick a goal for the day.'}
        </p>
      </div>
    </article>
  );
}
