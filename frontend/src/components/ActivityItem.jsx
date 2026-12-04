import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Check, FileText, X, Zap, Flame } from 'lucide-react'
import { toggleEntry, updateNote, deleteTempEntry } from '../lib/api'
import ConfirmDialog from './ConfirmDialog'
import { describeError } from '../lib/errors'
import { toast } from '../lib/toast'
import Button from './ui/Button'
import { EASE_OUT } from '../lib/motion'

const ActivityItem = ({ entry, streak, onUpdate, onDelete, index = 0 }) => {
    const [isEditingNote, setIsEditingNote] = useState(false)
    const [note, setNote] = useState(entry.note || '')
    const [loading, setLoading] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const shouldReduceMotion = useReducedMotion()
    const noteRef = useRef(null)

    useEffect(() => {
        if (isEditingNote && noteRef.current) {
            const el = noteRef.current
            el.focus()
            // Mover el cursor al final del texto existente
            const length = el.value.length
            el.setSelectionRange(length, length)
        }
    }, [isEditingNote])

    const handleToggle = async () => {
        setLoading(true)
        try {
            const { data } = await toggleEntry(entry.id)
            onUpdate(data)
        } catch (error) {
            console.error('Error al togglear:', error)
            toast.error(describeError(error, `No se pudo actualizar "${entry.title}". Inténtalo de nuevo.`))
        } finally {
            setLoading(false)
        }
    }

    const handleSaveNote = async () => {
        const trimmed = note.trim()
        try {
            const { data } = await updateNote(entry.id, trimmed)
            setNote(trimmed)
            onUpdate(data)
            setIsEditingNote(false)
        } catch (error) {
            console.error('Error al guardar nota:', error)
            toast.error(describeError(error, 'No se pudo guardar la nota. Tu texto sigue aquí; inténtalo de nuevo.'))
        }
    }

    const handleDeleteClick = () => {
        setShowDeleteDialog(true)
    }

    const handleDeleteConfirm = async () => {
        try {
            await deleteTempEntry(entry.id)
            onDelete(entry.id)
            setShowDeleteDialog(false)
        } catch (error) {
            console.error('Error al eliminar:', error)
            setShowDeleteDialog(false)
            toast.error(describeError(error, 'No se pudo eliminar la actividad. Inténtalo de nuevo.'))
        }
    }

    // La racha llega contada hasta ayer; hoy suma en cuanto se marca
    const streakDays = typeof streak === 'number' ? streak + (entry.done ? 1 : 0) : 0

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSaveNote()
        } else if (e.key === 'Escape') {
            e.preventDefault()
            setNote(entry.note || '')
            setIsEditingNote(false)
        }
    }
    
    const content = (
        <div className={`
            group rounded-[var(--radius-xl)] border p-[var(--space-4)] transition-colors-base
            ${entry.done
                ? 'bg-[var(--color-emerald-950-20)] border-[var(--color-emerald-900-40)]'
                : 'bg-[var(--color-bg-surface)] border-[var(--color-border)] hover:border-[var(--color-border-hover)]'
            }
        `}>
            {/* Main row */}
            <div className="flex items-center gap-[var(--space-3)]">
                {/* Toda la zona círculo + nombre marca la actividad (más fácil de acertar en móvil) */}
                <button
                    type="button"
                    onClick={handleToggle}
                    disabled={loading}
                    aria-pressed={entry.done}
                    title={entry.done ? 'Marcar como pendiente' : 'Marcar como completada'}
                    className="no-press group/toggle flex-1 min-w-0 flex items-center gap-[var(--space-3)] text-left min-h-12 -my-[var(--space-3)] rounded-[var(--radius-md)]"
                >
                    {/* Al presionar solo se encoge el círculo; el texto no se mueve */}
                    <span
                        aria-hidden="true"
                        className="flex-shrink-0 transition-transform-base group-active/toggle:scale-90"
                    >
                        <span
                            className={`
                                w-6 h-6 rounded-[var(--radius-full)] border-2 flex items-center justify-center
                                transition-colors-base
                                ${entry.done
                                    ? 'bg-[var(--color-accent)] border-[var(--color-accent)]'
                                    : 'border-[var(--color-text-disabled)] group-hover/toggle:border-[var(--color-accent-subtle)]'
                                }
                                ${loading ? 'opacity-50' : ''}
                            `}
                        >
                            {entry.done && (
                                <Check className="w-3 h-3 text-[var(--color-zinc-950)]" strokeWidth={3.5} />
                            )}
                        </span>
                    </span>
                    <span className={`
                        flex-1 min-w-0 break-words text-sm font-medium transition-colors-base
                        ${entry.done ? 'line-through text-[var(--color-text-disabled)]' : 'text-[var(--color-text-secondary)]'}
                    `}>
                        {entry.title}
                    </span>
                </button>

                {streakDays >= 2 && (
                    <span
                        title={`Racha: ${streakDays} veces seguidas`}
                        className={`flex items-center gap-[var(--space-1)] font-mono text-xs tabular-nums flex-shrink-0 ${entry.done ? 'text-[var(--color-accent-text)]' : 'text-[var(--color-text-disabled)]'}`}
                    >
                        <Flame aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {streakDays}
                        <span className="sr-only"> veces seguidas</span>
                    </span>
                )}

                {entry.is_temp && (
                    <span className="flex items-center gap-[var(--space-1)] text-[11px] text-[var(--color-warning-text)] bg-[var(--color-warning-bg)] h-5 px-[var(--space-2)] rounded-[var(--radius-full)] font-medium">
                        <Zap className="w-3 h-3" strokeWidth={2} />
                        Solo hoy
                    </span>
                )}

                <button
                    onClick={() => setIsEditingNote(!isEditingNote)}
                    className={`max-sm:w-12 max-sm:h-12 max-sm:-my-[var(--space-3)] flex items-center justify-center flex-shrink-0 ${entry.is_temp ? '' : 'max-sm:-mr-[var(--space-3)] '}text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)] transition-colors-base p-[var(--space-1)] rounded-[var(--radius-md)] hover:bg-[var(--color-bg-surface)]`}
                    title={entry.note ? 'Editar nota' : 'Agregar nota'}
                    aria-label={`${entry.note ? 'Editar nota de' : 'Agregar nota a'} ${entry.title}`}
                    aria-expanded={isEditingNote}
                >
                    <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>

                {/* Delete button for temp entries */}
                {entry.is_temp && (
                    <button
                        onClick={handleDeleteClick}
                        className="max-sm:w-12 max-sm:h-12 max-sm:-my-[var(--space-3)] flex items-center justify-center flex-shrink-0 max-sm:-ml-[var(--space-3)] max-sm:-mr-[var(--space-3)] text-[var(--color-text-disabled)] hover:text-[var(--color-error)] transition-colors-base p-[var(--space-1)] rounded-[var(--radius-md)] hover:bg-[var(--color-error-bg)]"
                        title="Eliminar actividad"
                        aria-label={`Eliminar ${entry.title}`}
                    >
                        <X className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                )}
            </div>

            {/* Note editor */}
            <AnimatePresence>
                {isEditingNote && (
                    <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="overflow-hidden"
                    >
                        <div className="mt-[var(--space-3)] pl-[var(--space-9)]">
                            <textarea
                                ref={noteRef}
                                onKeyDown={handleKeyDown}
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="Escribe una anotación..."
                                aria-label={`Nota de ${entry.title}`}
                                rows={2}
                                maxLength={200}
                                className="w-full bg-[var(--color-bg-input)] text-[var(--color-text-secondary)] text-sm rounded-[var(--radius-lg)] px-[var(--space-3)] py-[var(--space-2)] border border-[var(--color-border-input)] focus:outline-none focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)] resize-none transition-colors-base placeholder:text-[var(--color-text-placeholder)]"
                            />
                            <div className="flex gap-[var(--space-2)] mt-[var(--space-2)]">
                                <Button variant="primary" size="sm"
                                    onClick={handleSaveNote}
                                >
                                    Guardar
                                </Button>
                                <Button variant="ghost" size="sm"
                                    onClick={() => {
                                        setNote(entry.note || '')
                                        setIsEditingNote(false)
                                    }}
                                >
                                    Cancelar
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Saved note display */}
            {!isEditingNote && entry.note && (
                <p className="mt-[var(--space-2)] pl-[var(--space-9)] text-xs text-[var(--color-text-disabled)] italic leading-relaxed">
                    {entry.note}
                </p>
            )}
        </div>
    )

    const deleteDialog = (
        <ConfirmDialog
            isOpen={showDeleteDialog}
            onClose={() => setShowDeleteDialog(false)}
            onConfirm={handleDeleteConfirm}
            title={`¿Eliminar "${entry.title}"?`}
            message="Es una actividad solo de hoy: desaparece de tu día y no se puede deshacer."
            confirmText="Eliminar"
            cancelText="Cancelar"
        />
    )

    // Wrap in motion for stagger animation
    if (shouldReduceMotion) {
        return (
            <div>
                {content}
                {deleteDialog}
            </div>
        )
    }

    return (
        <motion.div
            layout="position"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.35,
                layout: {
                    duration: 0.45,
                    ease: EASE_OUT
                },
                delay: index * 0.04,
                ease: EASE_OUT
            }}
        >
            {content}
            {deleteDialog}
        </motion.div>
    )
}

export default ActivityItem
