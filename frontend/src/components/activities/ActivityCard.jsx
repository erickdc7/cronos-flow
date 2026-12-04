import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Pencil, Trash2, Pause, Play } from 'lucide-react'
import { getScheduleLabel } from '../../lib/schedule'
import { EASE_OUT } from '../../lib/motion'
import ActivityEditForm from './ActivityEditForm'

const ICON_MORPH = { duration: 0.2, ease: EASE_OUT }

// Tarjeta de una actividad en la página Actividades: vista normal o edición en línea.
// Al pausar o reactivar, el icono cambia al instante y la tarjeta se va a su nuevo grupo
// cuando responde el servidor (Settings espera un momento para que el cambio se vea).
const ActivityCard = ({ ref, activity, index, isExpired, isEditing, onStartEdit, onSave, onCancelEdit, onToggle, onDelete, isTitleTaken }) => {
    const shouldReduceMotion = useReducedMotion()
    const [pendingActive, setPendingActive] = useState(null)
    const active = pendingActive ?? activity.is_active

    const handleToggle = async () => {
        // Reactivar una de fecha vencida abre el diálogo de nueva fecha: ahí no hay cambio inmediato
        if (!(activity.is_active === false && isExpired)) setPendingActive(!activity.is_active)
        try {
            await onToggle()
        } finally {
            setPendingActive(null)
        }
    }

    const morph = shouldReduceMotion ? { duration: 0 } : ICON_MORPH
    const iconIn = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -90 }
    const iconOut = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: 90 }

    return (
        <motion.div
            ref={ref}
            layout={shouldReduceMotion ? false : 'position'}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: activity.is_active ? 1 : 0.6, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, transition: { duration: 0.15, ease: EASE_OUT } }}
            transition={{
                duration: 0.3,
                delay: Math.min(index, 8) * 0.04,
                ease: EASE_OUT,
                layout: { duration: 0.25, ease: EASE_OUT },
            }}
            className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-4)]"
        >
            {isEditing ? (
                <ActivityEditForm activity={activity} onSave={onSave} onCancel={onCancelEdit} isTitleTaken={isTitleTaken} />
            ) : (
                <div className="flex items-center gap-[var(--space-3)]">
                    <div className="flex-1 min-w-0">
                        <p className="text-[var(--color-text-secondary)] text-sm font-medium sm:truncate max-sm:break-words">{activity.title}</p>
                        {activity.description && (
                            <p className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-1)]">{activity.description}</p>
                        )}
                        <span className={`inline-flex items-center h-5 text-[11px] px-[var(--space-2)] rounded-[var(--radius-sm)] mt-[var(--space-1)] font-medium ${isExpired
                            ? 'text-[var(--color-warning-text)] bg-[var(--color-warning-bg)]'
                            : 'text-[var(--color-accent-subtle)] bg-[var(--color-accent-bg)]'
                            }`}>
                            {isExpired
                                ? `Venció el ${getScheduleLabel(activity.schedule)}`
                                : getScheduleLabel(activity.schedule)}
                        </span>
                    </div>
                    <div className="flex items-center gap-[var(--space-1)] max-sm:gap-0 max-sm:-mr-[var(--space-3)] flex-shrink-0">
                        <button
                            onClick={onStartEdit}
                            className="max-sm:w-12 max-sm:h-12 flex items-center justify-center p-[var(--space-2)] text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)] rounded-md hover:bg-[var(--color-bg-surface)] transition-colors-base"
                            title="Editar"
                            aria-label={`Editar ${activity.title}`}
                        >
                            <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                            onClick={handleToggle}
                            aria-label={`${active ? 'Pausar' : 'Reactivar'} ${activity.title}`}
                            className={`max-sm:w-12 max-sm:h-12 flex items-center justify-center p-[var(--space-2)] rounded-md transition-colors-base ${active
                                ? 'text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-surface)]'
                                : 'text-[var(--color-accent-subtle)] hover:bg-[var(--color-accent-bg)]'
                                }`}
                            title={active ? 'Pausar (deja de aparecer en Hoy)' : 'Reactivar'}
                        >
                            {/* Un icono gira y se encoge mientras el otro entra en su lugar */}
                            <span aria-hidden="true" className="grid w-3.5 h-3.5 *:col-start-1 *:row-start-1">
                                <AnimatePresence initial={false}>
                                    <motion.span
                                        key={active ? 'pause' : 'play'}
                                        initial={iconIn}
                                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                        exit={iconOut}
                                        transition={morph}
                                        className="flex"
                                    >
                                        {active ? (
                                            <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
                                        ) : (
                                            <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
                                        )}
                                    </motion.span>
                                </AnimatePresence>
                            </span>
                        </button>
                        <button
                            onClick={onDelete}
                            className="max-sm:w-12 max-sm:h-12 flex items-center justify-center p-[var(--space-2)] text-[var(--color-text-disabled)] hover:text-[var(--color-error)] rounded-md hover:bg-[var(--color-error-bg)] transition-colors-base"
                            title="Eliminar"
                            aria-label={`Eliminar ${activity.title}`}
                        >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                    </div>
                </div>
            )}
        </motion.div>
    )
}

export default ActivityCard
