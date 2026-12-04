import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ListPlus } from 'lucide-react'
import LoadingSpinner from '../LoadingSpinner'
import AnimatedCheck from '../ui/AnimatedCheck'
import { EASE_OUT } from '../../lib/motion'
import { formatLongDate, toISODate, capitalizeFirst, isEditableDate, EDIT_WINDOW_DAYS } from '../../lib/dates'

const PANEL = 'bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-5)]'

// Sin actividades ese día: mensaje distinto si es hoy o un día pasado
const EmptyDay = ({ isToday }) => (
    <div className="flex flex-col items-center text-center py-[var(--space-6)]">
        <div className="w-11 h-11 rounded-[var(--radius-full)] bg-[var(--color-zinc-800-60)] border border-[var(--color-zinc-700-50)] flex items-center justify-center mb-[var(--space-3)]">
            <ListPlus className="w-5 h-5 text-[var(--color-text-disabled)]" strokeWidth={1.5} />
        </div>
        <p className="text-[var(--color-text-tertiary)] text-sm font-medium mb-[var(--space-1)]">
            {isToday ? 'Aún no registras actividades hoy' : 'No se registró ninguna actividad'}
        </p>
        <p className="text-[var(--color-text-disabled)] text-xs mb-[var(--space-4)] leading-relaxed max-w-[220px]">
            {isToday
                ? 'No tienes actividades configuradas todavía. Agrega tus rutinas diarias para empezar a llevar un registro.'
                : 'Este día no tenías actividades configuradas. Agrega tus rutinas diarias para empezar a llevar un registro.'}
        </p>
        <Link
            to="/settings"
            className="text-[var(--color-accent-text)] hover:text-[var(--color-accent-text-hover)] text-xs font-medium transition-colors-base bg-[var(--color-success-bg)] border border-[var(--color-success-border)] px-[var(--space-3)] py-[var(--space-2)] rounded-[var(--radius-lg)]"
        >
            Ir a Actividades
        </Link>
    </div>
)

// Una actividad del día elegido. Si el día se puede corregir, toda la fila es un botón
// que la marca o desmarca (como en Hoy).
const DayEntry = ({ entry, index, onToggle, toggling }) => {
    const shouldReduceMotion = useReducedMotion()
    const Row = onToggle ? motion.button : motion.div
    // Muestra el cambio al instante; si el servidor falla vuelve al estado real
    const [optimisticDone, setOptimisticDone] = useState(null)
    const done = optimisticDone ?? entry.done

    const handleClick = async () => {
        setOptimisticDone(!done)
        try {
            await onToggle(entry)
        } finally {
            setOptimisticDone(null)
        }
    }

    return (
        <Row
            {...(onToggle ? {
                type: 'button',
                onClick: handleClick,
                disabled: toggling,
                'aria-pressed': done,
                title: done ? 'Marcar como no hecha' : 'Marcar como hecha',
            } : {})}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.25,
                delay: index * 0.04,
                ease: EASE_OUT
            }}
            className={`
                w-full text-left flex items-start gap-[var(--space-3)] p-[var(--space-3)] rounded-[var(--radius-lg)] transition-colors duration-150
                ${done ? 'bg-[var(--color-emerald-950-20)]' : 'bg-[var(--color-zinc-800-30)]'}
                ${onToggle ? 'no-press group/entry min-h-11 hover:ring-1 hover:ring-[var(--color-border-hover)]' : ''}
            `}
        >
            {/* Al presionar solo se encoge el círculo; el texto no se mueve */}
            <span aria-hidden="true" className="flex-shrink-0 transition-transform-base group-active/entry:scale-90">
                <AnimatedCheck
                    variant="outline"
                    done={done}
                    hoverClass={onToggle ? 'group-hover/entry:text-[var(--color-accent-subtle)]' : ''}
                />
            </span>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-[var(--space-2)] flex-wrap">
                    <p className="text-sm font-medium">
                        <span
                            data-done={done}
                            className={`strike-draw ${done ? 'text-[var(--color-text-disabled)]' : 'text-[var(--color-text-secondary)]'}`}
                        >
                            {entry.title}
                        </span>
                    </p>
                    {entry.is_temp && (
                        <span className="text-xs text-[var(--color-warning-text)] bg-[var(--color-warning-bg)] border border-[var(--color-warning-border)] px-[var(--space-2)] py-[var(--space-1)] rounded-[var(--radius-full)] font-medium leading-none">
                            Solo ese día
                        </span>
                    )}
                </div>
                {entry.note && (
                    <p className="text-xs text-[var(--color-text-disabled)] mt-[var(--space-1)] italic leading-relaxed">
                        {entry.note}
                    </p>
                )}
            </div>
        </Row>
    )
}

// Panel con el detalle del día elegido (o el aviso para elegir uno).
// En escritorio va en la columna derecha; en móvil (inline) se abre bajo el día tocado.
const DayDetail = ({ log, entries, loading, inline = false, onToggleEntry, togglingId }) => {
    const shouldReduceMotion = useReducedMotion()
    const today = toISODate()
    const editable = Boolean(log && onToggleEntry && isEditableDate(log.date, today))

    return (
        <div className={inline ? '' : 'relative md:min-h-[320px] max-md:hidden'}>
            <div className={inline ? '' : 'md:absolute md:inset-0'}>
                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className={`${PANEL} flex items-center justify-center ${inline ? 'h-24' : 'h-48 md:h-full'}`}
                        >
                            <LoadingSpinner message="" size="small" />
                        </motion.div>
                    ) : log ? (
                        <motion.div
                            key={log.date}
                            initial={shouldReduceMotion ? false : { opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -8 }}
                            transition={{ duration: 0.25, ease: EASE_OUT }}
                            className={`${PANEL} ${inline ? '' : 'md:h-full md:overflow-y-auto'}`}
                        >
                            {/* En móvil la fecha ya se ve en el día tocado justo encima */}
                            <h2 className={`text-[var(--color-text-secondary)] font-semibold text-sm mb-[var(--space-4)] ${inline ? 'sr-only' : ''}`}>
                                {capitalizeFirst(formatLongDate(log.date))}
                            </h2>

                            {entries.length > 0 && log.date < today && (
                                <p className="text-[var(--color-text-disabled)] text-xs mb-[var(--space-3)]">
                                    {editable
                                        ? '¿Se te olvidó marcar algo? Toca una actividad para corregirla.'
                                        : `Solo se pueden corregir los últimos ${EDIT_WINDOW_DAYS} días.`}
                                </p>
                            )}

                            {entries.length === 0 ? (
                                <EmptyDay isToday={log.date === toISODate()} />
                            ) : (
                                <div className="flex flex-col gap-[var(--space-2)]">
                                    {entries.map((entry, index) => (
                                        <DayEntry
                                            key={entry.id}
                                            entry={entry}
                                            index={index}
                                            onToggle={editable ? onToggleEntry : undefined}
                                            toggling={togglingId === entry.id}
                                        />
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={`${PANEL} flex items-center justify-center h-48 md:h-full`}
                        >
                            <p className="text-[var(--color-text-disabled)] text-sm">
                                Selecciona un día para ver el detalle
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}

export default DayDetail
