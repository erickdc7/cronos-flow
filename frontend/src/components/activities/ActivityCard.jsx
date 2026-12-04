import { motion, useReducedMotion } from 'motion/react'
import { Pencil, Trash2, Pause, Play } from 'lucide-react'
import { getScheduleLabel } from '../../lib/schedule'
import { EASE_OUT } from '../../lib/motion'
import ActivityEditForm from './ActivityEditForm'

// Tarjeta de una actividad en la página Actividades: vista normal o edición en línea
const ActivityCard = ({ activity, index, isExpired, isEditing, onStartEdit, onSave, onCancelEdit, onToggle, onDelete, isTitleTaken }) => {
    const shouldReduceMotion = useReducedMotion()

    return (
        <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.3,
                delay: Math.min(index, 8) * 0.04,
                ease: EASE_OUT
            }}
            className={`
                bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-4)] transition-opacity-base
                ${!activity.is_active ? 'opacity-60' : ''}
            `}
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
                            onClick={onToggle}
                            aria-label={`${activity.is_active ? 'Pausar' : 'Reactivar'} ${activity.title}`}
                            className={`max-sm:w-12 max-sm:h-12 flex items-center justify-center p-[var(--space-2)] rounded-md transition-colors-base ${activity.is_active
                                ? 'text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-surface)]'
                                : 'text-[var(--color-accent-subtle)] hover:bg-[var(--color-accent-bg)]'
                                }`}
                            title={activity.is_active ? 'Pausar (deja de aparecer en Hoy)' : 'Reactivar'}
                        >
                            {activity.is_active ? (
                                <Pause className="w-3.5 h-3.5" strokeWidth={1.75} />
                            ) : (
                                <Play className="w-3.5 h-3.5" strokeWidth={1.75} />
                            )}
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
