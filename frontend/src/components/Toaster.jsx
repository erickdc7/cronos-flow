import { useSyncExternalStore } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { subscribe, getToasts, dismissToast } from '../lib/toast'

const STYLES = {
    error: {
        icon: AlertCircle,
        iconClass: 'text-[var(--color-error)]',
        borderClass: 'border-[var(--color-error-border)]',
    },
    success: {
        icon: CheckCircle2,
        iconClass: 'text-[var(--color-success)]',
        borderClass: 'border-[var(--color-success-border)]',
    },
}

const Toaster = () => {
    const toasts = useSyncExternalStore(subscribe, getToasts)
    const shouldReduceMotion = useReducedMotion()

    return (
        <div
            className="fixed bottom-[var(--space-4)] max-sm:bottom-[calc(var(--space-16)+env(safe-area-inset-bottom))] inset-x-0 z-[60] flex flex-col items-center gap-[var(--space-2)] px-[var(--space-4)] pointer-events-none"
            aria-live="assertive"
            aria-atomic="false"
        >
            <AnimatePresence initial={false}>
                {toasts.map(({ id, type, message }) => {
                    const { icon: Icon, iconClass, borderClass } = STYLES[type] || STYLES.error
                    return (
                        <motion.div
                            key={id}
                            layout={shouldReduceMotion ? false : 'position'}
                            role={type === 'error' ? 'alert' : 'status'}
                            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                            className={`pointer-events-auto w-full max-w-sm flex items-start gap-[var(--space-2-5)] bg-[var(--color-zinc-900)] border ${borderClass} rounded-[var(--radius-lg)] pl-[var(--space-3-5)] pr-[var(--space-1-5)] py-[var(--space-2)] shadow-[var(--shadow-2xl)]`}
                        >
                            <Icon className={`w-4 h-4 flex-shrink-0 mt-[9px] ${iconClass}`} strokeWidth={2} />
                            <p className="flex-1 text-sm text-[var(--color-text-secondary)] leading-snug py-[var(--space-1-5)]">
                                {message}
                            </p>
                            <button
                                type="button"
                                onClick={() => dismissToast(id)}
                                aria-label="Cerrar aviso"
                                className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-zinc-800-60)] transition-colors-base"
                            >
                                <X className="w-4 h-4" strokeWidth={2} />
                            </button>
                        </motion.div>
                    )
                })}
            </AnimatePresence>
        </div>
    )
}

export default Toaster
