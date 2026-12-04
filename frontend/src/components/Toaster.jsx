import { useSyncExternalStore } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { subscribe, getToasts, dismissToast } from '../lib/toast'
import { EASE_OUT } from '../lib/motion'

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
                {toasts.map(({ id, type, message, action }) => {
                    const { icon: Icon, iconClass, borderClass } = STYLES[type] || STYLES.error
                    return (
                        <motion.div
                            key={id}
                            layout={shouldReduceMotion ? false : 'position'}
                            role={type === 'error' ? 'alert' : 'status'}
                            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                            transition={{ duration: 0.2, ease: EASE_OUT }}
                            className={`pointer-events-auto w-full max-w-sm flex items-start gap-[var(--space-3)] bg-[var(--color-zinc-900)] border ${borderClass} rounded-[var(--radius-lg)] pl-[var(--space-4)] pr-[var(--space-2)] py-[var(--space-2)] shadow-[var(--shadow-2xl)]`}
                        >
                            <Icon className={`w-4 h-5 flex-shrink-0 mt-[var(--space-2)] ${iconClass}`} strokeWidth={2} />
                            <p className="flex-1 text-sm text-[var(--color-text-secondary)] leading-5 py-[var(--space-2)]">
                                {message}
                            </p>
                            {action && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        dismissToast(id)
                                        action.onClick()
                                    }}
                                    className="flex-shrink-0 h-9 max-sm:min-h-11 px-[var(--space-3)] self-center rounded-[var(--radius-md)] text-sm font-medium text-[var(--color-accent-text)] hover:text-[var(--color-accent-text-hover)] hover:bg-[var(--color-zinc-800-60)] transition-colors-base"
                                >
                                    {action.label}
                                </button>
                            )}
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
