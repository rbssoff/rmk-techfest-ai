import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    createInitialMockSnapshot,
    type MockSimulationSnapshot,
} from '../services/mockSimulationEngine';
import {
    getControlAvailability,
    type SimulationLifecycleController,
} from './useSimulationLifecycle';

// Uses Render URL in production, or empty string locally (uses Vite proxy)
const API_BASE = (
    (import.meta as ImportMeta & { env?: { VITE_API_BASE_URL?: string } }).env
        ?.VITE_API_BASE_URL ?? ''
).replace(/\/$/, '');

export type BackendSnapshot = Omit<MockSimulationSnapshot, 'isMockMode'> & {
    isMockMode: boolean;
};

export function useBackendSimulation() {
    const [snapshot, setSnapshot] = useState<BackendSnapshot>(() => ({
        ...createInitialMockSnapshot('Waiting to connect to Python AI server...', 'neutral'),
        isMockMode: false,
    }));
    const [pendingAction, setPendingAction] =
        useState<SimulationLifecycleController['pendingAction']>(null);
    const [confirmingReset, setConfirmingReset] = useState(false);

    const inFlightRef = useRef(false);

    const fetchLatestState = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE}/api/simulation/state`);
            if (!res.ok) return;
            const data = (await res.json()) as BackendSnapshot;
            setSnapshot(data);
        } catch {
            // Backend not reachable yet
        }
    }, []);

    // Load initial state when the page opens
    useEffect(() => {
        void fetchLatestState();
    }, [fetchLatestState]);

    // Keep fetching live updates every 700ms while simulation is Running
    useEffect(() => {
        if (snapshot.lifecycle.status !== 'Running') return;
        const id = window.setInterval(() => {
            void fetchLatestState();
        }, 700);
        return () => window.clearInterval(id);
    }, [snapshot.lifecycle.status, fetchLatestState]);

    const sendCommand = useCallback(
        async (action: 'start' | 'pause' | 'resume' | 'reset') => {
            if (inFlightRef.current) return;
            inFlightRef.current = true;
            setPendingAction(action);
            setConfirmingReset(false);

            try {
                const res = await fetch(`${API_BASE}/api/simulation/${action}`, {
                    method: 'POST',
                });
                if (res.ok) {
                    const data = (await res.json()) as BackendSnapshot;
                    setSnapshot(data);
                } else {
                    setSnapshot((prev: BackendSnapshot) => ({
                        ...prev,
                        lifecycle: {
                            ...prev.lifecycle,
                            lastFeedback: `Python server returned error ${res.status} on ${action}.`,
                            feedbackTone: 'error',
                        },
                    }));
                }
            } catch {
                setSnapshot((prev: BackendSnapshot) => ({
                    ...prev,
                    lifecycle: {
                        ...prev.lifecycle,
                        lastFeedback:
                            'Could not reach Python AI server. Make sure uvicorn is running.',
                        feedbackTone: 'error',
                    },
                }));
            } finally {
                inFlightRef.current = false;
                setPendingAction(null);
            }
        },
        []
    );

    const requestStart = useCallback(() => sendCommand('start'), [sendCommand]);
    const requestPause = useCallback(() => sendCommand('pause'), [sendCommand]);
    const requestResume = useCallback(() => sendCommand('resume'), [sendCommand]);
    const confirmReset = useCallback(() => sendCommand('reset'), [sendCommand]);

    const requestResetConfirmation = useCallback(() => {
        if (snapshot.lifecycle.status === 'Ready') return;
        setConfirmingReset(true);
    }, [snapshot.lifecycle.status]);

    const cancelResetConfirmation = useCallback(() => {
        setConfirmingReset(false);
    }, []);

    const dismissFeedback = useCallback(() => {
        setSnapshot((prev: BackendSnapshot) => ({
            ...prev,
            lifecycle: { ...prev.lifecycle, lastFeedback: null },
        }));
    }, []);

    const availability = useMemo(
        () => getControlAvailability(snapshot.lifecycle.status, pendingAction),
        [snapshot.lifecycle.status, pendingAction]
    );

    const lifecycleController: SimulationLifecycleController = useMemo(
        () => ({
            lifecycle: snapshot.lifecycle,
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
        }),
        [
            snapshot.lifecycle,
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
        ]
    );

    return { snapshot, lifecycleController };
}