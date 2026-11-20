import { useState, useEffect, useId } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Sparkles, Search, X, ChevronDown, SearchX } from 'lucide-react'
import { getActivities, createActivity, updateActivity, deleteActivity, syncToday } from '../lib/api'
import PageTransition from '../components/PageTransition'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import { describeError } from '../lib/errors'
import { toast } from '../lib/toast'
import { useDialog } from '../hooks/useDialog'
import FrequencySelector, { isSpecificDate, getScheduleLabel } from '../components/FrequencySelector'


// Activas primero (A-Z), luego inactivas (A-Z)
const sortActivities = (list) => [...list].sort((a, b) => {
    if (a.is_active !== b.is_active) return a.is_active ? -1 : 1
    return a.title.localeCompare(b.title)
})

// Búsqueda sin distinguir mayúsculas ni tildes
const normalizeText = (text = '') =>
    text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// A partir de cuántas actividades vale la pena mostrar el buscador
const SEARCH_THRESHOLD = 6

const Settings = () => {
    const [activities, setActivities] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [newTitle, setNewTitle] = useState('')
    const [newDescription, setNewDescription] = useState('')
    const [newSchedule, setNewSchedule] = useState('daily')
    const [adding, setAdding] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [editTitle, setEditTitle] = useState('')
    const [editDescription, setEditDescription] = useState('')
    const [editSchedule, setEditSchedule] = useState('daily')
    const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null })
    const [rescheduleDialog, setRescheduleDialog] = useState({ isOpen: false, activity: null })
    const [rescheduleDate, setRescheduleDate] = useState('')
    const [query, setQuery] = useState('')
    const [showInactive, setShowInactive] = useState(false)
    const shouldReduceMotion = useReducedMotion()
    const sectionId = useId()
    const rescheduleRef = useDialog(
        rescheduleDialog.isOpen,
        () => setRescheduleDialog({ isOpen: false, activity: null })
    )

    const fetchActivities = async () => {
        setLoading(true)
        try {
            const { data } = await getActivities()
            setActivities(sortActivities(data))
            setLoadError(null)
        } catch (err) {
            console.error('Error al cargar actividades:', err)
            setLoadError(describeError(err, 'Inténtalo de nuevo en un momento.'))
            return
        } finally {
            setLoading(false)
        }

        // La sincronización del día es secundaria: si falla, la lista ya cargó
        try {
            await syncToday()
        } catch (err) {
            console.error('Error al sincronizar el día:', err)
        }
    }

    useEffect(() => {
        fetchActivities()
        // eslint-disable-next-line react-hooks/set-state-in-effect
    }, [])

    const handleCreate = async (e) => {
        e.preventDefault()
        if (!newTitle.trim()) return
        setAdding(true)
        try {
            const { data } = await createActivity(newTitle.trim(), newDescription.trim(), newSchedule)
            setActivities(prev => sortActivities([...prev, data]))
            setNewTitle('')
            setNewDescription('')
            setNewSchedule('daily')
            setShowForm(false)
        } catch (err) {
            console.error('Error al crear actividad:', err)
            toast.error(describeError(err, 'No se pudo crear la actividad. Tus datos siguen en el formulario; inténtalo de nuevo.'))
        } finally {
            setAdding(false)
        }
    }

    const handleStartEdit = (activity) => {
        setEditingId(activity.id)
        setEditTitle(activity.title)
        setEditDescription(activity.description || '')
        setEditSchedule(activity.schedule || 'daily')
    }

    const handleSaveEdit = async (id) => {
        if (!editTitle.trim()) return
        try {
            const { data } = await updateActivity(id, {
                title: editTitle.trim(),
                description: editDescription.trim() || null,
                schedule: editSchedule
            })
            setActivities(prev => sortActivities(prev.map(a => a.id === data.id ? data : a)))
            setEditingId(null)
        } catch (err) {
            console.error('Error al editar actividad:', err)
            toast.error(describeError(err, 'No se pudieron guardar los cambios. Inténtalo de nuevo.'))
        }
    }

    // Helper: check if a specific-date activity is expired
    const isExpiredSpecificDate = (activity) => {
        if (!isSpecificDate(activity.schedule)) return false
        const today = new Date()
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
        return activity.schedule < todayStr
    }

    const handleToggleActive = async (activity) => {
        // If trying to activate an expired specific-date activity, show reschedule modal
        if (!activity.is_active && isExpiredSpecificDate(activity)) {
            setRescheduleDialog({ isOpen: true, activity })
            setRescheduleDate('')
            return
        }

        try {
            const { data } = await updateActivity(activity.id, {
                is_active: !activity.is_active
            })
            setActivities(prev => sortActivities(prev.map(a => a.id === data.id ? data : a)))
            if (!data.is_active && !showInactive) {
                toast.success(`"${data.title}" se desactivó. La encuentras en Inactivas.`)
            }
        } catch (err) {
            console.error('Error al actualizar:', err)
            toast.error(describeError(err, `No se pudo ${activity.is_active ? 'desactivar' : 'activar'} "${activity.title}". Inténtalo de nuevo.`))
        }
    }

    const handleRescheduleConfirm = async () => {
        if (!rescheduleDate || !isSpecificDate(rescheduleDate)) return
        try {
            const { data } = await updateActivity(rescheduleDialog.activity.id, {
                is_active: true,
                schedule: rescheduleDate
            })
            setActivities(prev => sortActivities(prev.map(a => a.id === data.id ? data : a)))
            setRescheduleDialog({ isOpen: false, activity: null })
            setRescheduleDate('')
        } catch (err) {
            console.error('Error al reprogramar:', err)
            toast.error(describeError(err, 'No se pudo reprogramar la actividad. Inténtalo de nuevo.'))
        }
    }

    const handleDeleteClick = (id) => {
        setDeleteDialog({ isOpen: true, id })
    }

    const handleDeleteConfirm = async () => {
        try {
            await deleteActivity(deleteDialog.id)
            setActivities(prev => prev.filter(a => a.id !== deleteDialog.id))
            setDeleteDialog({ isOpen: false, id: null })
        } catch (err) {
            console.error('Error al eliminar:', err)
            setDeleteDialog({ isOpen: false, id: null })
            toast.error(describeError(err, 'No se pudo eliminar la actividad. Inténtalo de nuevo.'))
        }
    }

    if (loading) {
        return (
            <div className="min-h-[100dvh] flex items-center justify-center bg-[var(--color-bg)]">
                <LoadingSpinner message="Cargando actividades..." />
            </div>
        )
    }

    // Grupos: lo que se repite, lo que ocurre un solo día y lo que está apagado
    const normalizedQuery = normalizeText(query.trim())
    const isSearching = normalizedQuery.length > 0
    const visible = isSearching
        ? activities.filter(a =>
            normalizeText(a.title).includes(normalizedQuery) ||
            normalizeText(a.description || '').includes(normalizedQuery))
        : activities
    const routines = visible.filter(a => a.is_active && !isSpecificDate(a.schedule))
    const dated = visible
        .filter(a => a.is_active && isSpecificDate(a.schedule))
        .sort((a, b) => a.schedule.localeCompare(b.schedule))
    const inactive = visible.filter(a => !a.is_active)
    const visibleCount = visible.length
    // Al buscar, las inactivas que coinciden se muestran siempre
    const inactiveOpen = showInactive || isSearching

    const renderActivity = (activity, index) => (
                                <motion.div
                                    key={activity.id}
                                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.3,
                                        delay: Math.min(index, 8) * 0.04,
                                        ease: [0.23, 1, 0.32, 1]
                                    }}
                                    className={`
                                        bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-4)] transition-opacity-base
                                        ${!activity.is_active ? 'opacity-60' : ''}
                                    `}
                                >
                                    {/* Edit mode */}
                                    {editingId === activity.id ? (
                                        <div className="flex flex-col gap-[var(--space-3)]">
                                            <input
                                                type="text"
                                                aria-label="Nombre de la actividad"
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                                autoFocus
                                                maxLength={50}
                                                className="w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-3-5)] py-[var(--space-2-5)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)] text-sm transition-colors-base"
                                            />
                                            <input
                                                type="text"
                                                aria-label="Descripción"
                                                value={editDescription}
                                                onChange={(e) => setEditDescription(e.target.value)}
                                                placeholder="Descripción opcional"
                                                maxLength={150}
                                                className="w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-3-5)] py-[var(--space-2-5)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)] text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)]"
                                            />
                                            <FrequencySelector value={editSchedule} onChange={setEditSchedule} />
                                            <div className="flex gap-[var(--space-2)]">
                                                <button
                                                    onClick={() => handleSaveEdit(activity.id)}
                                                    className="max-sm:min-h-11 max-sm:px-[var(--space-4)] text-xs bg-[var(--color-accent)] text-[var(--color-zinc-950)] font-medium px-[var(--space-3)] py-[var(--space-1-5)] rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors-base"
                                                >
                                                    Guardar
                                                </button>
                                                <button
                                                    onClick={() => setEditingId(null)}
                                                    className="max-sm:min-h-11 max-sm:px-[var(--space-4)] text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] px-[var(--space-3)] py-[var(--space-1-5)] rounded-[var(--radius-lg)] transition-colors-base"
                                                >
                                                    Cancelar
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        /* View mode */
                                        <div className="flex items-center gap-[var(--space-3)]">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[var(--color-text-secondary)] text-sm font-medium sm:truncate max-sm:break-words">{activity.title}</p>
                                                {activity.description && (
                                                    <p className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-0-5)]">{activity.description}</p>
                                                )}
                                                <span className={`inline-block text-[11px] px-[var(--space-1-5)] py-[1px] rounded-[var(--radius-sm)] mt-[var(--space-1)] font-medium ${isExpiredSpecificDate(activity)
                                                    ? 'text-[var(--color-warning-text)] bg-[var(--color-warning-bg)]'
                                                    : 'text-[var(--color-accent-subtle)] bg-[var(--color-accent-bg)]'
                                                    }`}>
                                                    {isExpiredSpecificDate(activity)
                                                        ? `Venció el ${getScheduleLabel(activity.schedule)}`
                                                        : getScheduleLabel(activity.schedule)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-[var(--space-1-5)] max-sm:gap-0 max-sm:-mr-[var(--space-2-5)] flex-shrink-0">
                                                <button
                                                    onClick={() => handleStartEdit(activity)}
                                                    className="max-sm:w-11 max-sm:h-11 flex items-center justify-center p-[var(--space-1-5)] text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)] rounded-md hover:bg-[var(--color-bg-surface)] transition-colors-base"
                                                    title="Editar"
                                                    aria-label={`Editar ${activity.title}`}
                                                >
                                                    <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                                                </button>
                                                <button
                                                    onClick={() => handleToggleActive(activity)}
                                                    role="switch"
                                                    aria-checked={activity.is_active}
                                                    aria-label={`${activity.title}: activa`}
                                                    className={`max-sm:w-11 max-sm:h-11 flex items-center justify-center p-[var(--space-1-5)] rounded-md transition-colors-base ${activity.is_active
                                                        ? 'text-[var(--color-accent-subtle)] hover:bg-[var(--color-accent-bg)]'
                                                        : 'text-[var(--color-text-disabled)] hover:bg-[var(--color-bg-surface)] hover:text-[var(--color-text-muted)]'
                                                        }`}
                                                    title={activity.is_active ? 'Desactivar' : 'Activar'}
                                                >
                                                    {activity.is_active ? (
                                                        <ToggleRight className="w-5 h-5" strokeWidth={1.5} />
                                                    ) : (
                                                        <ToggleLeft className="w-5 h-5" strokeWidth={1.5} />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(activity.id)}
                                                    className="max-sm:w-11 max-sm:h-11 flex items-center justify-center p-[var(--space-1-5)] text-[var(--color-text-disabled)] hover:text-[var(--color-error)] rounded-md hover:bg-[var(--color-error-bg)] transition-colors-base"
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

    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] px-[var(--space-4)] py-[var(--space-6)] max-sm:pb-24">
            <PageTransition>
                <div className="max-w-2xl mx-auto">

                    <div className="flex items-center justify-between gap-[var(--space-3)] mb-[var(--space-6)]">
                        <div>
                            <h1 className="text-[var(--color-text-primary)] text-2xl font-semibold tracking-tight">Actividades</h1>
                            <p className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-1)]">
                                Rutinas y recordatorios. Lo activo aparece en Hoy el día que toca.
                            </p>
                        </div>
                        <button
                            onClick={() => setShowForm(true)}
                            className="flex items-center gap-[var(--space-1-5)] max-sm:min-h-11 flex-shrink-0 bg-[var(--color-accent)] text-[var(--color-zinc-950)] text-sm font-medium px-[var(--space-3-5)] py-[var(--space-2)] rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors-base"
                        >
                            <Plus className="w-4 h-4" strokeWidth={2.5} />
                            Nueva
                        </button>
                    </div>

                    {/* New activity form */}
                    <AnimatePresence>
                        {showForm && (
                            <motion.form
                                onSubmit={handleCreate}
                                initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                                className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-5)] mb-[var(--space-8)]"
                            >
                                <h2 className="text-[var(--color-text-secondary)] font-medium text-sm mb-[var(--space-4)]">Nueva actividad</h2>
                                <div className="flex flex-col gap-[var(--space-3)]">
                                    <div>
                                        <label htmlFor="new-activity-title" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-1-5)] block">Nombre <span aria-hidden="true">*</span></label>
                                        <input
                                            type="text"
                                            id="new-activity-title"
                                            required
                                            value={newTitle}
                                            onChange={(e) => setNewTitle(e.target.value)}
                                            placeholder="Nombre de la actividad"
                                            autoFocus
                                            maxLength={50}
                                            className="w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-3-5)] py-[var(--space-2-5)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)] text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)]"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="new-activity-description" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-1-5)] block">Descripción</label>
                                        <input
                                            type="text"
                                            id="new-activity-description"
                                            value={newDescription}
                                            onChange={(e) => setNewDescription(e.target.value)}
                                            placeholder="Descripción opcional"
                                            maxLength={150}
                                            className="w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-3-5)] py-[var(--space-2-5)] border border-[var(--color-border)] focus:outline-none focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)] text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)]"
                                        />
                                    </div>
                                    <FrequencySelector value={newSchedule} onChange={setNewSchedule} />
                                    <div className="flex gap-[var(--space-2)] pt-[var(--space-1)]">
                                        <button
                                            type="submit"
                                            disabled={adding}
                                            className="max-sm:min-h-11 text-sm bg-[var(--color-accent)] text-[var(--color-zinc-950)] font-medium px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors-base disabled:bg-[var(--color-zinc-800-60)] disabled:text-[var(--color-text-disabled-on-bg)]"
                                        >
                                            {adding ? 'Guardando...' : 'Guardar'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowForm(false)
                                                setNewTitle('')
                                                setNewDescription('')
                                                setNewSchedule('daily')
                                            }}
                                            className="max-sm:min-h-11 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] transition-colors-base"
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </div>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    {/* Activity list */}
                    {loadError ? (
                        <ErrorState
                            title="No pudimos cargar tus actividades"
                            description={loadError}
                            onRetry={fetchActivities}
                        />
                    ) : activities.length === 0 ? (
                        <EmptyState
                            icon={Sparkles}
                            title="No tienes actividades configuradas"
                            description='Agrega tu primera rutina o recordatorio con el botón "Nueva"'
                        />
                    ) : (
                        <>
                            {activities.length > SEARCH_THRESHOLD && (
                                <div className="relative mb-[var(--space-6)]">
                                    <Search aria-hidden="true" className="absolute left-[var(--space-3-5)] top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-disabled)] pointer-events-none" strokeWidth={1.5} />
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Buscar actividad"
                                        aria-label="Buscar actividad"
                                        className="w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] pl-10 pr-11 py-[var(--space-2-5)] border border-[var(--color-border)] text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)]"
                                    />
                                    {query && (
                                        <button
                                            type="button"
                                            onClick={() => setQuery('')}
                                            aria-label="Borrar búsqueda"
                                            className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] rounded-[var(--radius-md)] transition-colors-base"
                                        >
                                            <X className="w-4 h-4" strokeWidth={2} />
                                        </button>
                                    )}
                                </div>
                            )}

                            {isSearching && visibleCount === 0 ? (
                                <EmptyState
                                    icon={SearchX}
                                    title={`Nada coincide con "${query.trim()}"`}
                                    description="Prueba con otra palabra o revisa cómo está escrita."
                                    action={
                                        <button
                                            type="button"
                                            onClick={() => setQuery('')}
                                            className="min-h-10 text-sm font-medium text-[var(--color-text-primary)] bg-[var(--color-bg-input)] border border-[var(--color-zinc-700)] hover:border-[var(--color-zinc-600)] hover:bg-[var(--color-zinc-800)] px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] transition-colors-base"
                                        >
                                            Ver todas
                                        </button>
                                    }
                                />
                            ) : (
                                <div className="flex flex-col gap-[var(--space-8)]">
                                    {routines.length > 0 && (
                                        <section aria-labelledby={`${sectionId}-routines`}>
                                            <div className="flex items-baseline justify-between gap-[var(--space-3)] mb-[var(--space-3)]">
                                                <h2 id={`${sectionId}-routines`} className="text-[var(--color-text-secondary)] text-sm font-semibold">
                                                    Rutinas
                                                    <span className="font-mono text-xs font-normal text-[var(--color-text-disabled)] tabular-nums ml-[var(--space-2)]">{routines.length}</span>
                                                </h2>
                                                <p className="text-[var(--color-text-disabled)] text-xs text-right">Se repiten según su frecuencia</p>
                                            </div>
                                            <div className="flex flex-col gap-[var(--space-2-5)]">
                                                {routines.map(renderActivity)}
                                            </div>
                                        </section>
                                    )}

                                    {dated.length > 0 && (
                                        <section aria-labelledby={`${sectionId}-dated`}>
                                            <div className="flex items-baseline justify-between gap-[var(--space-3)] mb-[var(--space-3)]">
                                                <h2 id={`${sectionId}-dated`} className="text-[var(--color-text-secondary)] text-sm font-semibold">
                                                    Con fecha
                                                    <span className="font-mono text-xs font-normal text-[var(--color-text-disabled)] tabular-nums ml-[var(--space-2)]">{dated.length}</span>
                                                </h2>
                                                <p className="text-[var(--color-text-disabled)] text-xs text-right">Aparecen un solo día, la más próxima primero</p>
                                            </div>
                                            <div className="flex flex-col gap-[var(--space-2-5)]">
                                                {dated.map(renderActivity)}
                                            </div>
                                        </section>
                                    )}

                                    {inactive.length > 0 && (
                                        <section aria-labelledby={`${sectionId}-inactive`}>
                                            <h2 id={`${sectionId}-inactive`} className="text-sm font-semibold">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowInactive(prev => !prev)}
                                                    aria-expanded={inactiveOpen}
                                                    aria-controls={`${sectionId}-inactive-list`}
                                                    disabled={isSearching}
                                                    className="no-press w-full min-h-11 flex items-center justify-between gap-[var(--space-3)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors-base disabled:cursor-default"
                                                >
                                                    <span>
                                                        Inactivas
                                                        <span className="font-mono text-xs font-normal text-[var(--color-text-disabled)] tabular-nums ml-[var(--space-2)]">{inactive.length}</span>
                                                    </span>
                                                    <span className="flex items-center gap-[var(--space-2)] text-xs font-normal text-[var(--color-text-disabled)]">
                                                        {!isSearching && (inactiveOpen ? 'Ocultar' : 'Mostrar')}
                                                        {!isSearching && (
                                                            <ChevronDown aria-hidden="true" className={`w-4 h-4 transition-transform-base ${inactiveOpen ? 'rotate-180' : ''}`} strokeWidth={2} />
                                                        )}
                                                    </span>
                                                </button>
                                            </h2>
                                            {inactiveOpen && (
                                                <div id={`${sectionId}-inactive-list`} className="flex flex-col gap-[var(--space-2-5)] mt-[var(--space-1)]">
                                                    {inactive.map(renderActivity)}
                                                </div>
                                            )}
                                        </section>
                                    )}
                                </div>
                            )}
                        </>
                    )}

                    {/* Reschedule Modal */}
                    {rescheduleDialog.isOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <div
                                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                                onClick={() => setRescheduleDialog({ isOpen: false, activity: null })}
                            />
                            <motion.div
                                ref={rescheduleRef}
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="reschedule-title"
                                tabIndex={-1}
                                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                                className="relative bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-6)] w-full max-w-sm shadow-2xl"
                            >
                                <h3 id="reschedule-title" className="text-[var(--color-text-primary)] font-semibold text-base mb-[var(--space-1)]">
                                    Reprogramar actividad
                                </h3>
                                <p className="text-[var(--color-text-disabled)] text-xs mb-[var(--space-4)]">
                                    La fecha de la actividad <span className="text-[var(--color-text-secondary)] font-medium">"{rescheduleDialog.activity?.title}"</span> ya pasó. Selecciona una nueva fecha para reactivarla.
                                </p>

                                <FrequencySelector
                                    value={rescheduleDate || 'specific'}
                                    onChange={(val) => {
                                        if (isSpecificDate(val)) setRescheduleDate(val)
                                    }}
                                    specificOnly
                                />

                                <div className="flex gap-[var(--space-2)] mt-[var(--space-5)]">
                                    <button
                                        onClick={handleRescheduleConfirm}
                                        disabled={!rescheduleDate || !isSpecificDate(rescheduleDate)}
                                        className="max-sm:min-h-11 text-sm bg-[var(--color-accent)] text-[var(--color-zinc-950)] font-medium px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors-base disabled:bg-[var(--color-zinc-800-60)] disabled:text-[var(--color-text-disabled-on-bg)]"
                                    >
                                        Reprogramar
                                    </button>
                                    <button
                                        onClick={() => setRescheduleDialog({ isOpen: false, activity: null })}
                                        className="max-sm:min-h-11 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] transition-colors-base"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}

                    <ConfirmDialog
                        isOpen={deleteDialog.isOpen}
                        onClose={() => setDeleteDialog({ isOpen: false, id: null })}
                        onConfirm={handleDeleteConfirm}
                        title="¿Estás seguro de eliminar esta actividad?"
                        message="Esta acción no se puede deshacer."
                        confirmText="Eliminar"
                        cancelText="Cancelar"
                    />

                </div>
            </PageTransition>
        </div>
    )
}

export default Settings