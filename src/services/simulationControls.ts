import type {
  FinalSimulationReportData,
  SimulationLifecycleAction,
  SimulationLifecycleStatus,
} from '../types/dashboard';
import { clampPercentage, formatInrAmount } from '../utils/formatters';

export interface SimulationBackendCommandResult {
  ok: boolean;
  status?: SimulationLifecycleStatus;
  currentDay?: number | null;
  totalDays?: number;
  backendConfirmedEnded?: boolean;
  message: string;
  finalReport?: FinalSimulationReportData | null;
}

export interface SimulationControlAdapter {
  startSimulation: () => Promise<SimulationBackendCommandResult>;
  pauseSimulation: () => Promise<SimulationBackendCommandResult>;
  resumeSimulation: () => Promise<SimulationBackendCommandResult>;
  resetSimulation: () => Promise<SimulationBackendCommandResult>;
  fetchSimulationState?: () => Promise<SimulationBackendCommandResult>;
}

const VALID_LIFECYCLE_STATUSES: ReadonlySet<SimulationLifecycleStatus> = new Set([
  'Ready',
  'Running',
  'Paused',
  'Completed',
  'Failed',
]);

function isValidLifecycleStatus(value: unknown): value is SimulationLifecycleStatus {
  return typeof value === 'string' && VALID_LIFECYCLE_STATUSES.has(value as SimulationLifecycleStatus);
}

const ACTION_ENDPOINTS: Record<SimulationLifecycleAction, string> = {
  start: '/start',
  pause: '/pause',
  resume: '/resume',
  reset: '/reset',
};

const ACTION_LABELS: Record<SimulationLifecycleAction, string> = {
  start: 'Start Simulation',
  pause: 'Pause Simulation',
  resume: 'Resume Simulation',
  reset: 'Reset Simulation',
};

async function postLifecycleCommand(
  baseUrl: string,
  action: SimulationLifecycleAction
): Promise<SimulationBackendCommandResult> {
  const endpoint = `${baseUrl.replace(/\/$/, '')}${ACTION_ENDPOINTS[action]}`;
  const label = ACTION_LABELS[action];

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        message: `${label} is waiting for the Python simulation server to connect.`,
      };
    }

    const payload = (await response.json()) as Record<string, unknown>;

    if (!response.ok) {
      const errMessage =
        typeof payload.message === 'string' && payload.message.trim().length > 0
          ? payload.message
          : `${label} could not be completed right now.`;
      return {
        ok: false,
        status: isValidLifecycleStatus(payload.status) ? payload.status : undefined,
        message: errMessage,
      };
    }

    const nextStatus = isValidLifecycleStatus(payload.status) ? payload.status : undefined;
    const nextDay =
      typeof payload.currentDay === 'number' || payload.currentDay === null
        ? (payload.currentDay as number | null)
        : undefined;
    const nextTotalDays =
      typeof payload.totalDays === 'number' ? payload.totalDays : undefined;
    const confirmedEnded =
      typeof payload.backendConfirmedEnded === 'boolean'
        ? payload.backendConfirmedEnded
        : nextStatus === 'Completed' || nextStatus === 'Failed';

    const defaultAck = nextStatus
      ? `${label} received. Simulation is now ${nextStatus}.`
      : `${label} received.`;

    return {
      ok: true,
      status: nextStatus,
      currentDay: nextDay,
      totalDays: nextTotalDays,
      backendConfirmedEnded: confirmedEnded,
      message:
        typeof payload.message === 'string' && payload.message.trim().length > 0
          ? payload.message
          : defaultAck,
      finalReport:
        payload.finalReport && typeof payload.finalReport === 'object'
          ? (payload.finalReport as FinalSimulationReportData)
          : undefined,
    };
  } catch {
    return {
      ok: false,
      message: `${label} could not reach the simulation server. Please make sure the backend is running.`,
    };
  }
}

export function createHttpSimulationControlAdapter(
  baseUrl = '/api/simulation'
): SimulationControlAdapter {
  return {
    startSimulation: () => postLifecycleCommand(baseUrl, 'start'),
    pauseSimulation: () => postLifecycleCommand(baseUrl, 'pause'),
    resumeSimulation: () => postLifecycleCommand(baseUrl, 'resume'),
    resetSimulation: () => postLifecycleCommand(baseUrl, 'reset'),
    fetchSimulationState: async () => {
      const endpoint = `${baseUrl.replace(/\/$/, '')}/status`;
      try {
        const response = await fetch(endpoint);
        const contentType = response.headers.get('content-type') ?? '';
        if (!response.ok || !contentType.includes('application/json')) {
          return {
            ok: false,
            message: 'Simulation status endpoint unavailable.',
          };
        }
        const payload = (await response.json()) as Record<string, unknown>;
        const status = isValidLifecycleStatus(payload.status) ? payload.status : undefined;
        return {
          ok: true,
          status,
          currentDay:
            typeof payload.currentDay === 'number' || payload.currentDay === null
              ? (payload.currentDay as number | null)
              : undefined,
          totalDays: typeof payload.totalDays === 'number' ? payload.totalDays : undefined,
          backendConfirmedEnded:
            typeof payload.backendConfirmedEnded === 'boolean'
              ? payload.backendConfirmedEnded
              : status === 'Completed' || status === 'Failed',
          message:
            typeof payload.message === 'string'
              ? payload.message
              : 'Synced simulation state with backend.',
          finalReport:
            payload.finalReport && typeof payload.finalReport === 'object'
              ? (payload.finalReport as FinalSimulationReportData)
              : undefined,
        };
      } catch {
        return {
          ok: false,
          message: 'Unable to reach simulation status endpoint.',
        };
      }
    },
  };
}

export function buildFinalReportText(report: FinalSimulationReportData): string {
  const hype = clampPercentage(report.finalCrowdHypePercent);
  const energy = clampPercentage(report.finalTeamEnergyPercent);
  const lines: string[] = [
    'RMK TECHFEST — FINAL SIMULATION REPORT',
    '======================================',
    `Final Status: ${report.finalStatus}`,
    `Reached Day 0: ${report.reachedDayZero ? 'Yes' : 'No'}${
      report.endedOnDay !== null ? ` (Ended on Day ${report.endedOnDay})` : ''
    }`,
    '',
    'Final Metrics',
    '-------------',
    `Final Budget: ${formatInrAmount(report.finalBudgetInr)}`,
    `Final Crowd Hype: ${hype !== null ? `${hype}%` : '--%'}`,
    `Final Team Energy: ${energy !== null ? `${energy}%` : '--%'}`,
    `Total Crises Generated: ${report.totalCrisesGenerated ?? '--'}`,
    `Total Crises Resolved: ${report.totalCrisesResolved ?? '--'}`,
    ...(report.totalCrisesMitigated !== undefined
      ? [`Total Crises Mitigated: ${report.totalCrisesMitigated ?? '--'}`]
      : []),
    ...(report.totalCrisesActive !== undefined
      ? [`Crises Still Active: ${report.totalCrisesActive ?? '--'}`]
      : []),
    `Total AI Decisions Made: ${report.totalAiDecisionsMade ?? '--'}`,
    '',
    'Performance Summary',
    '-------------------',
    report.overallPerformanceSummary ?? 'No summary narrative supplied by backend.',
  ];

  if (report.failureOrTerminationReason) {
    lines.push('', `Termination / Failure Reason: ${report.failureOrTerminationReason}`);
  }

  return lines.join('\n');
}

export function downloadSimulationReport(
  report: FinalSimulationReportData,
  format: 'json' | 'txt'
): boolean {
  try {
    const content =
      format === 'json'
        ? JSON.stringify(report, null, 2)
        : buildFinalReportText(report);
    const mimeType = format === 'json' ? 'application/json' : 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rmk-techfest-simulation-report.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}
