import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { EASE_OUT } from '../../lib/motion'
import { formatLongDate, formatShortDate, capitalizeFirst } from '../../lib/dates'

const PAGER_BUTTON = 'w-9 h-9 max-sm:w-11 max-sm:h-11 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-disabled)] flex items-center justify-center transition-colors-base hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-surface)] disabled:opacity-40 disabled:hover:border-zinc-800/70 disabled:hover:text-zinc-500 disabled:hover:bg-zinc-900/40'

// Lista paginada de días del historial, con su barra de progreso.
// En móvil el detalle del día elegido se abre justo debajo de él (inlineDetail).
const DayList = ({ logs, pagination, loading, selectedDate, inlineDetail, onSelect, onPrevious, onNext }) => {
    const shouldReduceMotion = useReducedMotion()

    return (
        <div>
            <AnimatePresence mode="wait">
                <motion.div
                    key={pagination.page}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    className={`flex flex-col gap-[var(--space-2)] transition-opacity-base ${loading ? 'opacity-60 pointer-events-none' : ''}`}
                >
                    {logs.map((log, index) => {
                        const isSelected = selectedDate === log.date
                        const pct = log.total > 0 ? Math.round((log.completed / log.total) * 100) : 0
                        return (
                            <div key={log.id} className="flex flex-col gap-[var(--space-2)]">
                            <motion.button
                                onClick={() => onSelect(log.date)}
                                aria-expanded={isSelected}
                                aria-label={`${formatLongDate(log.date)}: ${log.completed} de ${log.total} completadas`}
                                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.3,
                                    delay: index * 0.03,
                                    ease: EASE_OUT
                                }}
                                className={`
                                    w-full text-left rounded-[var(--radius-xl)] p-[var(--space-4)] transition-colors-base group
                                    ${isSelected
                                        ? 'bg-[var(--color-accent-selected-bg)] border border-[var(--color-accent-selected-border)] ring-1 ring-[var(--color-accent-selected-ring)]'
                                        : 'bg-[var(--color-bg-elevated)] border border-[var(--color-border)] hover:border-[var(--color-border-hover)] hover:bg-[var(--color-bg-surface)]'
                                    }
                                `}
                            >
                                <div className="flex items-center justify-between mb-[var(--space-2)]">
                                    <p className={`text-sm font-medium ${isSelected ? 'text-[var(--color-accent-text-hover)]' : 'text-[var(--color-text-tertiary)]'}`}>
                                        {capitalizeFirst(formatShortDate(log.date))}
                                    </p>
                                    <div className="flex items-center gap-[var(--space-2)]">
                                        <span className="font-mono text-xs text-[var(--color-text-disabled)] tabular-nums">
                                            {log.completed}/{log.total}
                                        </span>
                                        <ChevronRight className={`w-3.5 h-3.5 transition-transform-base ${isSelected ? 'text-[var(--color-accent-subtle)] max-md:rotate-90 md:translate-x-[var(--space-1)]' : 'text-[var(--color-zinc-700)] group-hover:text-[var(--color-text-disabled)]'}`} strokeWidth={2} />
                                    </div>
                                </div>

                                {/* Progress bar */}
                                <div className="bg-[var(--color-zinc-800-80)] rounded-[var(--radius-full)] h-1 overflow-hidden">
                                    <div
                                        className={`h-1 rounded-[var(--radius-full)] transition-all-slower ${isSelected ? 'bg-[var(--color-accent-selected)]' : 'bg-[var(--color-accent)]'}`}
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </motion.button>
                            {isSelected && inlineDetail && (
                                <div className="md:hidden">{inlineDetail}</div>
                            )}
                            </div>
                        )
                    })}
                </motion.div>
            </AnimatePresence>

            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between gap-[var(--space-3)] mt-[var(--space-3)]">
                    <button
                        type="button"
                        onClick={onPrevious}
                        disabled={!pagination.hasPreviousPage || loading}
                        className={PAGER_BUTTON}
                        aria-label="Ver días más recientes"
                    >
                        <ChevronLeft className="w-4 h-4" strokeWidth={2} />
                    </button>

                    <div className="flex items-center gap-[var(--space-2)] min-w-0">
                        <span className="font-mono text-xs text-[var(--color-text-disabled)] tabular-nums whitespace-nowrap">
                            {pagination.page}/{pagination.totalPages}
                        </span>
                        <span className="text-xs text-[var(--color-zinc-700)]">/</span>
                        <span className="text-xs text-[var(--color-text-disabled)] whitespace-nowrap">
                            {pagination.total} días
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={onNext}
                        disabled={!pagination.hasNextPage || loading}
                        className={PAGER_BUTTON}
                        aria-label="Ver días anteriores"
                    >
                        <ChevronRight className="w-4 h-4" strokeWidth={2} />
                    </button>
                </div>
            )}
        </div>
    )
}

export default DayList
