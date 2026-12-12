import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MOCK_TICK_INTERVAL_MS, MOCK_TOTAL_DAYS } from '../data/mockSimulationData';
import {
  createInitialMockSnapshot,
  processMockDayTurn,
  type MockSimulationSnapshot,
} from '../services/mockSimulationEngine';
import {
  getControlAvailability,
  type SimulationLifecycleController,
} from './useSimulationLifecycle';

export function useMockSimulation() {
  const [snapshot, setSnapshot] = useState<MockSimulationSnapshot>(() =>
    createInitialMockSnapshot()
  );
  const [confirmingReset, setConfirmingReset] = useState(false);

  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    timerRef.current = window.setInterval(() => {
      setSnapshot((prev) => {
        if (prev.lifecycle.status !== 'Running') {
          return prev;
        }
        const nextDay = prev.currentDay - 1;
        if (nextDay < 0) {
          return prev;
        }
        const next = processMockDayTurn(prev, nextDay);
        if (next.lifecycle.status !== 'Running' && timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return next;
      });
    }, MOCK_TICK_INTERVAL_MS);
  }, [clearTimer]);

  useEffect(() => {
    if (snapshot.lifecycle.status !== 'Running') {
      clearTimer();
    }
  }, [snapshot.lifecycle.status, clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  const requestStart = useCallback(async () => {
    const currentStatus = snapshotRef.current.lifecycle.status;
    if (currentStatus !== 'Ready') {
      setSnapshot((prev) => ({
        ...prev,
        lifecycle: {
          ...prev.lifecycle,
          lastFeedback:
            'DEMO / MOCK DATA: Simulation is already active or needs a reset before starting again.',
          feedbackTone: 'warning',
        },
      }));
      return;
    }

    setConfirmingReset(false);
    setSnapshot((prev) => {
      if (prev.lifecycle.status !== 'Ready') return prev;
      return processMockDayTurn(prev, MOCK_TOTAL_DAYS);
    });
    startTimer();
  }, [startTimer]);

  const requestPause = useCallback(async () => {
    if (snapshotRef.current.lifecycle.status !== 'Running') {
      return;
    }

    clearTimer();
    setConfirmingReset(false);
    setSnapshot((prev) => {
      if (prev.lifecycle.status !== 'Running') return prev;
      return {
        ...prev,
        commandCentre: {
          ...prev.commandCentre,
          agentStatus: {
            ...prev.commandCentre.agentStatus,
            status: 'Standby',
            description: `DEMO / MOCK DATA: Simulation paused on Day ${prev.currentDay}. Click Resume to continue.`,
          },
        },
        timeline: {
          ...prev.timeline,
          simulationStatus: 'Paused',
        },
        lifecycle: {
          ...prev.lifecycle,
          status: 'Paused',
          lastFeedback: `DEMO / MOCK DATA: Simulation paused on Day ${prev.currentDay}.`,
          feedbackTone: 'warning',
        },
        statusInfo: {
          state: 'paused',
          label: 'Paused',
          detail: `DEMO / MOCK DATA · Paused on Day ${prev.currentDay}`,
        },
      };
    });
  }, [clearTimer]);

  const requestResume = useCallback(async () => {
    if (snapshotRef.current.lifecycle.status !== 'Paused') {
      return;
    }

    setConfirmingReset(false);
    setSnapshot((prev) => {
      if (prev.lifecycle.status !== 'Paused') return prev;
      return {
        ...prev,
        commandCentre: {
          ...prev.commandCentre,
          agentStatus: {
            ...prev.commandCentre.agentStatus,
            status: 'Decision Made',
            description: `DEMO / MOCK DATA: Resumed from Day ${prev.currentDay}. Continuing automatically toward Day 0.`,
          },
        },
        timeline: {
          ...prev.timeline,
          simulationStatus: 'Running',
        },
        lifecycle: {
          ...prev.lifecycle,
          status: 'Running',
          lastFeedback: `DEMO / MOCK DATA: Simulation resumed from Day ${prev.currentDay}.`,
          feedbackTone: 'success',
        },
        statusInfo: {
          state: 'active',
          label: 'Running',
          detail: `DEMO / MOCK DATA · Day ${prev.currentDay} of ${MOCK_TOTAL_DAYS}`,
        },
      };
    });
    startTimer();
  }, [startTimer]);

  const requestResetConfirmation = useCallback(() => {
    if (snapshotRef.current.lifecycle.status === 'Ready') {
      return;
    }
    setConfirmingReset(true);
    setSnapshot((prev) => ({
      ...prev,
      lifecycle: {
        ...prev.lifecycle,
        lastFeedback:
          'Confirm reset to restore the simulation back to the Day 15 starting state.',
        feedbackTone: 'warning',
      },
    }));
  }, []);

  const cancelResetConfirmation = useCallback(() => {
    setConfirmingReset(false);
    setSnapshot((prev) => ({
      ...prev,
      lifecycle: {
        ...prev.lifecycle,
        lastFeedback: 'Simulation reset cancelled.',
        feedbackTone: 'neutral',
      },
    }));
  }, []);

  const confirmReset = useCallback(async () => {
    clearTimer();
    setConfirmingReset(false);
    setSnapshot(
      createInitialMockSnapshot(
        'DEMO / MOCK DATA: Simulation reset to original Day 15 starting values.',
        'neutral'
      )
    );
  }, [clearTimer]);

  const dismissFeedback = useCallback(() => {
    setSnapshot((prev) => ({
      ...prev,
      lifecycle: {
        ...prev.lifecycle,
        lastFeedback: null,
      },
    }));
  }, []);

  const availability = useMemo(
    () => getControlAvailability(snapshot.lifecycle.status, null),
    [snapshot.lifecycle.status]
  );

  const lifecycleController: SimulationLifecycleController = useMemo(
    () => ({
      lifecycle: snapshot.lifecycle,
      pendingAction: null,
      confirmingReset,
      availability,
      requestStart,
      requestPause,
      requestResume,
      requestResetConfirmation,
      cancelResetConfirmation,
      confirmReset,
      dismissFeedback,
    }),
    [
      snapshot.lifecycle,
      confirmingReset,
      availability,
      requestStart,
      requestPause,
      requestResume,
      requestResetConfirmation,
      cancelResetConfirmation,
      confirmReset,
      dismissFeedback,
    ]
  );

  return {
    snapshot,
    lifecycleController,
  };
}
