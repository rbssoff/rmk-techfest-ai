import { useCallback, useEffect, useRef, useState } from 'react';
import type { BackendSnapshot } from './useBackendSimulation';

export type NotificationTone = 'critical' | 'warning' | 'success' | 'info';

export interface DashboardNotification {
    id: string;
    day: number | null;
    title: string;
    message: string;
    tone: NotificationTone;
    category: 'CRISIS' | 'BUDGET' | 'ENERGY' | 'HYPE' | 'SYSTEM';
    timestamp: string;
    read: boolean;
}

export function useNotifications(snapshot: BackendSnapshot) {
    const [items, setItems] = useState<DashboardNotification[]>([]);
    const [toasts, setToasts] = useState<DashboardNotification[]>([]);
    const [toastsEnabled, setToastsEnabled] = useState(true);

    const seenCrisisIdsRef = useRef<Set<string>>(new Set());
    const seenCrisisOutcomesRef = useRef<Map<string, string>>(new Map());
    const prevStatusRef = useRef<string>(snapshot.lifecycle.status);
    const flagsRef = useRef({
        warnedLowBudget: false,
        warnedCriticalBudget: false,
        warnedLowEnergy: false,
        celebratedHighHype: false,
    });

    const toastsEnabledRef = useRef(toastsEnabled);
    toastsEnabledRef.current = toastsEnabled;

    const pushNotification = useCallback(
        (entry: Omit<DashboardNotification, 'id' | 'timestamp' | 'read'>) => {
            const now = new Date();
            const timeStr = now.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            });
            const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            const fullItem: DashboardNotification = {
                ...entry,
                id,
                timestamp: timeStr,
                read: false,
            };

            setItems((prev) => [fullItem, ...prev].slice(0, 40));

            if (toastsEnabledRef.current) {
                setToasts((prev) => [fullItem, ...prev].slice(0, 2));
                window.setTimeout(() => {
                    setToasts((prev) => prev.filter((t) => t.id !== id));
                }, 4200);
            }
        },
        []
    );

    useEffect(() => {
        const status = snapshot.lifecycle.status;
        const prevStatus = prevStatusRef.current;

        // Reset tracking when simulation resets back to Ready
        if (status === 'Ready' && !snapshot.hasStarted) {
            if (prevStatus !== 'Ready') {
                seenCrisisIdsRef.current.clear();
                seenCrisisOutcomesRef.current.clear();
                flagsRef.current = {
                    warnedLowBudget: false,
                    warnedCriticalBudget: false,
                    warnedLowEnergy: false,
                    celebratedHighHype: false,
                };
                setItems([]);
                setToasts([]);
            }
            prevStatusRef.current = status;
            return;
        }

        // 1. Lifecycle transitions
        if (status !== prevStatus) {
            if (status === 'Running' && prevStatus === 'Ready') {
                pushNotification({
                    day: snapshot.currentDay,
                    title: 'Simulation Launched',
                    message: 'Autonomous AI Event Manager is now managing the 15-day countdown.',
                    tone: 'info',
                    category: 'SYSTEM',
                });
            } else if (status === 'Completed') {
                pushNotification({
                    day: snapshot.currentDay,
                    title: 'Day 0 Reached — Event Ready!',
                    message: 'All 15 days completed. Your Final Event Report is now unlocked.',
                    tone: 'success',
                    category: 'SYSTEM',
                });
            } else if (status === 'Failed') {
                pushNotification({
                    day: snapshot.currentDay,
                    title: 'Simulation Halted Early',
                    message:
                        snapshot.lifecycle.finalReport?.failureOrTerminationReason ??
                        'Critical resource depleted before Event Day.',
                    tone: 'critical',
                    category: 'SYSTEM',
                });
            }
            prevStatusRef.current = status;
        }

        // 2. New crises or crisis resolution updates
        for (const crisis of snapshot.crisisMonitor.history) {
            if (!seenCrisisIdsRef.current.has(crisis.id)) {
                seenCrisisIdsRef.current.add(crisis.id);
                seenCrisisOutcomesRef.current.set(crisis.id, crisis.status);

                pushNotification({
                    day: crisis.simulationDay,
                    title: `${crisis.severity} Crisis: ${crisis.title}`,
                    message: crisis.description,
                    tone:
                        crisis.severity === 'Critical' || crisis.severity === 'High'
                            ? 'critical'
                            : 'warning',
                    category: 'CRISIS',
                });

                if (crisis.status === 'Resolved' || crisis.status === 'Mitigated') {
                    pushNotification({
                        day: crisis.simulationDay,
                        title: `AI Response: ${crisis.status}`,
                        message: `${crisis.title} was ${crisis.status.toLowerCase()} by the Autonomous AI.`,
                        tone: 'success',
                        category: 'CRISIS',
                    });
                }
            } else {
                const oldOutcome = seenCrisisOutcomesRef.current.get(crisis.id);
                if (oldOutcome !== crisis.status) {
                    seenCrisisOutcomesRef.current.set(crisis.id, crisis.status);
                    if (crisis.status === 'Resolved' || crisis.status === 'Mitigated') {
                        pushNotification({
                            day: crisis.simulationDay,
                            title: `Crisis ${crisis.status}`,
                            message: `${crisis.title} has been ${crisis.status.toLowerCase()}.`,
                            tone: 'success',
                            category: 'CRISIS',
                        });
                    }
                }
            }
        }

        // 3. Smart Resource Threshold Alerts
        const budget = snapshot.metrics.budgetInr;
        const energy = snapshot.metrics.teamEnergyPercent;
        const hype = snapshot.metrics.crowdHypePercent;

        if (budget !== null) {
            if (budget <= 100000 && !flagsRef.current.warnedCriticalBudget) {
                flagsRef.current.warnedCriticalBudget = true;
                pushNotification({
                    day: snapshot.currentDay,
                    title: 'Critical Treasury Reserve',
                    message: `Remaining budget dropped to ₹${budget.toLocaleString('en-IN')}.`,
                    tone: 'critical',
                    category: 'BUDGET',
                });
            } else if (budget <= 250000 && !flagsRef.current.warnedLowBudget) {
                flagsRef.current.warnedLowBudget = true;
                pushNotification({
                    day: snapshot.currentDay,
                    title: 'Low Budget Advisory',
                    message: `Treasury dipped below ₹2,50,000 (currently ₹${budget.toLocaleString('en-IN')}).`,
                    tone: 'warning',
                    category: 'BUDGET',
                });
            }
        }

        if (energy !== null && energy <= 45 && !flagsRef.current.warnedLowEnergy) {
            flagsRef.current.warnedLowEnergy = true;
            pushNotification({
                day: snapshot.currentDay,
                title: 'Team Burnout Warning',
                message: `Team Energy fell to ${energy}%. Recovery protocols recommended.`,
                tone: 'warning',
                category: 'ENERGY',
            });
        }

        if (hype !== null && hype >= 80 && !flagsRef.current.celebratedHighHype) {
            flagsRef.current.celebratedHighHype = true;
            pushNotification({
                day: snapshot.currentDay,
                title: 'Peak Crowd Momentum!',
                message: `Crowd Hype surged past 80% (${hype}%). Strong festival turnout expected.`,
                tone: 'success',
                category: 'HYPE',
            });
        }
    }, [snapshot, pushNotification]);

    const unreadCount = items.filter((item) => !item.read).length;

    const markAllRead = useCallback(() => {
        setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    }, []);

    const clearAll = useCallback(() => {
        setItems([]);
    }, []);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return {
        items,
        unreadCount,
        toasts,
        toastsEnabled,
        setToastsEnabled,
        markAllRead,
        clearAll,
        dismissToast,
    };
}

export type NotificationController = ReturnType<typeof useNotifications>;