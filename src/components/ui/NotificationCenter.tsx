import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
    AlertOctagon,
    AlertTriangle,
    Bell,
    BellOff,
    CheckCheck,
    CheckCircle2,
    Flame,
    IndianRupee,
    Sparkles,
    Trash2,
    X,
    Zap,
} from 'lucide-react';
import type {
    DashboardNotification,
    NotificationController,
} from '../../hooks/useNotifications';

interface NotificationCenterProps {
    controller: NotificationController;
}

function NotificationIcon({ item }: { item: DashboardNotification }) {
    if (item.category === 'BUDGET') {
        return <IndianRupee aria-hidden="true" className="h-4 w-4 text-[#DF923F]" />;
    }
    if (item.category === 'ENERGY') {
        return <Zap aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />;
    }
    if (item.category === 'HYPE') {
        return <Flame aria-hidden="true" className="h-4 w-4 text-[#F4D9DC]" />;
    }
    if (item.tone === 'critical') {
        return <AlertOctagon aria-hidden="true" className="h-4 w-4 text-[#DF923F]" />;
    }
    if (item.tone === 'warning') {
        return <AlertTriangle aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />;
    }
    if (item.tone === 'success') {
        return <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-[#F5DB83]" />;
    }
    return <Sparkles aria-hidden="true" className="h-4 w-4 text-[#F4D9DC]" />;
}

export function NotificationCenter({ controller }: NotificationCenterProps) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const {
        items,
        unreadCount,
        toasts,
        toastsEnabled,
        setToastsEnabled,
        markAllRead,
        clearAll,
        dismissToast,
    } = controller;

    useEffect(() => {
        const handleOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, []);

    const handleToggle = () => {
        setOpen((prev) => {
            const next = !prev;
            if (next && unreadCount > 0) {
                markAllRead();
            }
            return next;
        });
    };

    return (
        <>
            <div ref={containerRef} className="relative">
                <button
                    type="button"
                    onClick={handleToggle}
                    aria-expanded={open}
                    aria-label={`Notifications (${unreadCount} unread)`}
                    className="relative inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#F5DB83]/38 bg-[#240D32]/60 text-[#F5DB83] transition-colors hover:border-[#F5DB83]/75 hover:bg-[#341547]/70 sm:h-9 sm:w-9"
                >
                    <Bell aria-hidden="true" className="h-4 w-4" />
                    {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DF923F] px-1 font-[var(--font-mono)] text-[10px] font-bold text-[#240D32] shadow-[0_0_8px_rgba(223,146,63,0.75)]">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>

                {/* Glass Notification Dropdown */}
                <AnimatePresence>
                    {open && (
                        <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.98 }}
                            transition={{ duration: 0.16 }}
                            className="glass-plum absolute right-0 mt-2.5 w-[320px] origin-top-right overflow-hidden rounded-2xl border border-[#F5DB83]/48 shadow-[0_20px_50px_rgba(17,5,27,0.78)] sm:w-[370px]"
                        >
                            <div className="flex items-center justify-between border-b border-[#F5DB83]/22 px-4 py-3">
                                <div>
                                    <h3 className="font-[var(--font-display)] text-sm font-bold text-[#FFF9F5]">
                                        Live Notifications
                                    </h3>
                                    <p className="text-[11px] text-[#D8BED2]">
                                        Real-time crisis, budget &amp; AI alerts
                                    </p>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setToastsEnabled(!toastsEnabled)}
                                        title={toastsEnabled ? 'Mute popup alerts' : 'Enable popup alerts'}
                                        className={`rounded-lg border px-2 py-1 text-[10px] font-medium transition-colors ${toastsEnabled
                                            ? 'border-[#F5DB83]/35 bg-[#240D32]/60 text-[#F5DB83]'
                                            : 'border-[#F4D9DC]/25 bg-[#240D32]/40 text-[#D8BED2]'
                                            }`}
                                    >
                                        {toastsEnabled ? (
                                            <span className="inline-flex items-center gap-1">
                                                <Bell aria-hidden="true" className="h-3 w-3" />
                                                Popups On
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1">
                                                <BellOff aria-hidden="true" className="h-3 w-3" />
                                                Muted
                                            </span>
                                        )}
                                    </button>

                                    {items.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={clearAll}
                                            title="Clear all notifications"
                                            className="rounded-lg border border-[#F5DB83]/22 bg-[#240D32]/60 p-1.5 text-[#D8BED2] transition-colors hover:text-[#FFF9F5]"
                                        >
                                            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="max-h-80 divide-y divide-[#F5DB83]/14 overflow-y-auto">
                                {items.length === 0 ? (
                                    <div className="px-4 py-8 text-center text-xs text-[#D8BED2]">
                                        <CheckCheck
                                            aria-hidden="true"
                                            className="mx-auto mb-2 h-5 w-5 text-[#F5DB83]/70"
                                        />
                                        No alerts yet. Crisis events and resource warnings will appear here live.
                                    </div>
                                ) : (
                                    items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/[0.04]"
                                        >
                                            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F5DB83]/25 bg-[#240D32]/70">
                                                <NotificationIcon item={item} />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-xs font-semibold text-[#FFF9F5]">
                                                        {item.title}
                                                    </span>
                                                    <span className="shrink-0 font-[var(--font-mono)] text-[10px] text-[#F5DB83]">
                                                        {item.day !== null ? `D${item.day}` : ''} · {item.timestamp}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-[11px] leading-relaxed text-[#E4CEE0]">
                                                    {item.message}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Live Floating Toast Alerts (Bottom-Right) */}
            <div
                aria-live="polite"
                className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
            >
                <AnimatePresence>
                    {toasts.map((toast) => (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, y: 16, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.96 }}
                            transition={{ duration: 0.2 }}
                            className={`glass-plum pointer-events-auto relative overflow-hidden rounded-xl border p-3.5 shadow-[0_14px_34px_rgba(17,5,27,0.72)] ${toast.tone === 'critical'
                                ? 'border-[#DF923F]/75'
                                : toast.tone === 'warning'
                                    ? 'border-[#F5DB83]/60'
                                    : 'border-[#F5DB83]/45'
                                }`}
                        >
                            <div className="flex items-start gap-2.5">
                                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F5DB83]/30 bg-[#240D32]/70">
                                    <NotificationIcon item={toast} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-[#FFF9F5]">
                                            {toast.title}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => dismissToast(toast.id)}
                                            aria-label="Dismiss notification"
                                            className="rounded p-0.5 text-[#D8BED2] hover:text-[#FFF9F5]"
                                        >
                                            <X aria-hidden="true" className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#E4CEE0]">
                                        {toast.message}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </>
    );
}