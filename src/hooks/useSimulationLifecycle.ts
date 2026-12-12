import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  SimulationLifecycleAction,
  SimulationLifecycleState,
  SimulationLifecycleStatus,
} from '../types/dashboard';
import {
  createHttpSimulationControlAdapter,
  type SimulationControlAdapter,
} from '../services/simulationControls';

export interface SimulationControlAvailability {
  canStart: boolean;
  canPause: boolean;
  canResume: boolean;
  canReset: boolean;
}

export function getControlAvailability(
  status: SimulationLifecycleStatus,
  pendingAction: SimulationLifecycleAction | null
): SimulationControlAvailability {
  if (pendingAction !== null) {
    return {
      canStart: false,
      canPause: false,
      canResume: false,
      canReset: false,
    };
  }

  return {
    canStart: status === 'Ready',
    canPause: status === 'Running',
    canResume: status === 'Paused',
    canReset: status === 'Running' || status === 'Paused' || status === 'Completed' || status === 'Failed',
  };
}

export function useSimulationLifecycle(
  initialState: SimulationLifecycleState,
  adapter?: SimulationControlAdapter
) {
  const controlAdapter = useMemo(
    () => adapter ?? createHttpSimulationControlAdapter(),
    [adapter]
  );

  const [lifecycle, setLifecycle] = useState<SimulationLifecycleState>(initialState);
  const [pendingAction, setPendingAction] = useState<SimulationLifecycleAction | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const lifecycleRef = useRef(lifecycle);
  lifecycleRef.current = lifecycle;

  const inFlightRef = useRef(false);

  useEffect(() => {
    setLifecycle(initialState);
  }, [initialState]);

  const dispatchAction = useCallback(
    async (action: SimulationLifecycleAction) => {
      if (inFlightRef.current) {
        return;
      }

      const currentStatus = lifecycleRef.current.status;
      if (action === 'start' && currentStatus !== 'Ready') {
        setLifecycle((prev) => ({
          ...prev,
          lastFeedback: 'The simulation is already started or waiting to be reset.',
          feedbackTone: 'warning',
        }));
        return;
      }

      if (action === 'pause' && currentStatus !== 'Running') {
        return;
      }

      if (action === 'resume' && currentStatus !== 'Paused') {
        return;
      }

      if (action === 'reset' && currentStatus === 'Ready') {
        return;
      }

      inFlightRef.current = true;
      setPendingAction(action);
      setConfirmingReset(false);

      const runner =
        action === 'start'
          ? controlAdapter.startSimulation
          : action === 'pause'
            ? controlAdapter.pauseSimulation
            : action === 'resume'
              ? controlAdapter.resumeSimulation
              : controlAdapter.resetSimulation;

      const result = await runner();

      setLifecycle((prev) => ({
        status: result.status ?? prev.status,
        currentDay: result.currentDay !== undefined ? result.currentDay : prev.currentDay,
        totalDays: result.totalDays ?? prev.totalDays,
        backendConfirmedEnded:
          result.backendConfirmedEnded !== undefined
            ? result.backendConfirmedEnded
            : prev.backendConfirmedEnded,
        lastFeedback: result.message,
        feedbackTone: result.ok ? 'success' : 'error',
        finalReport: result.finalReport !== undefined ? result.finalReport : prev.finalReport,
      }));

      inFlightRef.current = false;
      setPendingAction(null);
    },
    [controlAdapter]
  );

  const requestStart = useCallback(() => dispatchAction('start'), [dispatchAction]);
  const requestPause = useCallback(() => dispatchAction('pause'), [dispatchAction]);
  const requestResume = useCallback(() => dispatchAction('resume'), [dispatchAction]);

  const requestResetConfirmation = useCallback(() => {
    if (inFlightRef.current || lifecycleRef.current.status === 'Ready') {
      return;
    }
    setConfirmingReset(true);
    setLifecycle((prev) => ({
      ...prev,
      lastFeedback: 'Please confirm if you want to reset the simulation.',
      feedbackTone: 'warning',
    }));
  }, []);

  const cancelResetConfirmation = useCallback(() => {
    setConfirmingReset(false);
    setLifecycle((prev) => ({
      ...prev,
      lastFeedback: 'Simulation reset cancelled.',
      feedbackTone: 'neutral',
    }));
  }, []);

  const confirmReset = useCallback(() => dispatchAction('reset'), [dispatchAction]);

  const dismissFeedback = useCallback(() => {
    setLifecycle((prev) => ({
      ...prev,
      lastFeedback: null,
    }));
  }, []);

  const availability = useMemo(
    () => getControlAvailability(lifecycle.status, pendingAction),
    [lifecycle.status, pendingAction]
  );

  return {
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
  };
}

export type SimulationLifecycleController = ReturnType<typeof useSimulationLifecycle>;

