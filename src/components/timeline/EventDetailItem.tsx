import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Coins,
  RefreshCw,
} from 'lucide-react';
import type { TimelineEventType, TimelineTurnEvent } from '../../types/dashboard';
import { formatInrDelta } from '../../utils/formatters';

interface EventDetailItemProps {
  event: TimelineTurnEvent;
}

function EventTypeIcon({ eventType }: { eventType: TimelineEventType }) {
  switch (eventType) {
    case 'Crisis Generation':
      return <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 text-[#DF923F]" />;
    case 'AI Strategic Decision':
      return <BrainCircuit aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />;
    case 'Action Outcome':
      return <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5 text-[#F4D9DC]" />;
    case 'Updated Resource State':
      return <RefreshCw aria-hidden="true" className="h-3.5 w-3.5 text-[#B98DAA]" />;
    case 'Passive Resource Change':
    default:
      return <Coins aria-hidden="true" className="h-3.5 w-3.5 text-[#F5DB83]" />;
  }
}

function formatSignedPercent(value: number | null | undefined): string | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

export function EventDetailItem({ event }: EventDetailItemProps) {
  const changes = event.resourceChanges ?? null;
  const budgetText =
    changes?.budgetDeltaInr !== null && changes?.budgetDeltaInr !== undefined
      ? `Budget ${formatInrDelta(changes.budgetDeltaInr)}`
      : null;
  const hypeText = formatSignedPercent(changes?.crowdHypeDelta);
  const energyText = formatSignedPercent(changes?.teamEnergyDelta);

  const resourceBadges = [
    budgetText,
    hypeText ? `Crowd Hype ${hypeText}` : null,
    energyText ? `Team Energy ${energyText}` : null,
  ].filter((item): item is string => item !== null);

  return (
    <div className="rounded-xl border border-[#F5DB83]/20 bg-[#240D32]/52 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 font-semibold text-[#F5DB83]">
          <EventTypeIcon eventType={event.eventType} />
          <span>{event.eventType}</span>
        </div>

        <div className="flex items-center gap-2 font-[var(--font-mono)] text-[11px] tabular-nums text-[#D8BED2]">
          <span>Day {event.simulationDay}</span>
          {event.timestampOrTurnOrder !== null && event.timestampOrTurnOrder !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {typeof event.timestampOrTurnOrder === 'number'
                  ? `Step ${event.timestampOrTurnOrder}`
                  : event.timestampOrTurnOrder}
              </span>
            </>
          )}
        </div>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-[#FFF9F5] sm:text-sm">
        {event.description}
      </p>

      {(event.relatedReference || resourceBadges.length > 0) && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F5DB83]/14 pt-2 text-[11px]">
          {event.relatedReference ? (
            <span className="inline-flex items-center gap-1.5 text-[#E4CEE0]">
              <Activity aria-hidden="true" className="h-3 w-3 text-[#B98DAA]" />
              <span>Related: {event.relatedReference}</span>
            </span>
          ) : (
            <span />
          )}

          {resourceBadges.length > 0 && (
            <span className="font-[var(--font-mono)] tabular-nums text-[#F5DB83]">
              {resourceBadges.join(' · ')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
