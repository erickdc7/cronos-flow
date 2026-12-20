import { useState, useEffect, useId, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { Plus, Sparkles, SearchX } from 'lucide-react'
import { getActivities, createActivity, updateActivity, deleteActivity, syncToday } from '../lib/api'
import { invalidateTodayProgress } from '../lib/todayProgress'
import PageTransition from '../components/PageTransition'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import FullPageLoader from '../components/ui/FullPageLoader'
import ActivityCard from '../components/activities/ActivityCard'
import ActivityGroup from '../components/activities/ActivityGroup'
import ActivitySearch from '../components/activities/ActivitySearch'
import NewActivityForm from '../components/activities/NewActivityForm'
import RescheduleDialog from '../components/activities/RescheduleDialog'
import { describeError } from '../lib/errors'
import { toast, updateToast, isToastOpen } from '../lib/toast'
import { isSpecificDate, isExpiredSpecificDate } from '../lib/schedule'
import { toISODate } from '../lib/dates'

// Activas primero (A-Z), luego inactivas (A-Z)
const sortActivities = (list) => [...list].sort((a, b) => {
    if (a.is_active !== b.is_active) return a.is_active ? -1 : 1
    return a.title.localeCompare(b.title)
})

// Búsqueda sin distinguir mayúsculas ni tildes
const normalizeText = (text = '') =>
    text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// A partir de cuántas actividades vale la pena mostrar el buscador
const SEARCH_THRESHOLD = 6

const Settings = () => {
    const shouldReduceMotion = useReducedMotion()
    const [activities, setActivities] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)
    // Desde Hoy vacío, "Crear una rutina" llega con el formulario ya abierto
    const location = useLocation()
    const [showForm, setShowForm] = useState(() => Boolean(location.state?.openNewActivity))
    const [editingId, setEditingId] = useState(null)
    // Eliminadas que aún se pueden deshacer: se esconden ya y se borran al cerrarse el aviso
    const [pendingDeleteIds, setPendingDeleteIds] = useState(() => new Set())
    // Eliminaciones seguidas que comparten aviso (ver handleDelete)
    const deleteBatchRef = useRef(null)
    const [reschedulingActivity, setReschedulingActivity] = useState(null)
    const [query, setQuery] = useState('')
    const [showInactive, setShowInactive] = useState(false)
    const sectionId = useId()

    // Carga de actividades. reloadKey permite reintentar; las respuestas viejas se ignoran.
    useEffect(() => {
        let ignore = false

        const fetchActivities = async () => {
            try {
                const { data } = await getActivities()
                if (ignore) return
                setActivities(sortActivities(data))
                setLoadError(null)
            } catch (err) {
                if (ignore) return
                console.error('Error al cargar actividades:', err)
                setLoadError(describeError(err, 'Inténtalo de nuevo en un momento.'))
                return
            } finally {
                if (!ignore) setLoading(false)
            }

            // La sincronización del día es secundaria: si falla, la lista ya cargó
            try {
                await syncToday()
                invalidateTodayProgress()
            } catch (err) {
                console.error('Error al sincronizar el día:', err)
            }
        }

        fetchActivities()
        return () => { ignore = true }
    }, [reloadKey])

    const retryActivities = () => {
        setLoading(true)
        setReloadKey(key => key + 1)
    }

    const replaceActivity = (updated) =>
        setActivities(prev => sortActivities(prev.map(a => a.id === updated.id ? updated : a)))

    // ¿Ya existe otra actividad con este nombre? (sin distinguir mayúsculas ni tildes)
    const isTitleTaken = (title, exceptId) => {
        const wanted = normalizeText(title.trim())
        return wanted.length > 0 && activities.some(a => a.id !== exceptId && normalizeText(a.title) === wanted)
    }

    const handleCreate = async ({ title, description, schedule }) => {
        try {
            const { data } = await createActivity(title, description, schedule)
            setActivities(prev => sortActivities([...prev, data]))
            setShowForm(false)
            invalidateTodayProgress()
        } catch (err) {
            console.error('Error al crear actividad:', err)
            toast.error(describeError(err, 'No se pudo crear la actividad. Tus datos siguen en el formulario; inténtalo de nuevo.'))
        }
    }

    const handleSaveEdit = async (id, updates) => {
        try {
            const { data } = await updateActivity(id, updates)
            replaceActivity(data)
            setEditingId(null)
            invalidateTodayProgress()
        } catch (err) {
            console.error('Error al editar actividad:', err)
            toast.error(describeError(err, 'No se pudieron guardar los cambios. Inténtalo de nuevo.'))
        }
    }

    const isExpired = (activity) => isExpiredSpecificDate(activity.schedule, toISODate())

    const handleToggleActive = async (activity) => {
        // Reactivar una actividad de un solo día ya vencida pide una fecha nueva
        if (!activity.is_active && isExpired(activity)) {
            setReschedulingActivity(activity)
            return
        }

        try {
            // Espera un instante (aunque el servidor sea más rápido) para que se vea el cambio
            // de icono antes de que la tarjeta se vaya a su nuevo grupo
            const [{ data }] = await Promise.all([
                updateActivity(activity.id, { is_active: !activity.is_active }),
                new Promise(resolve => setTimeout(resolve, shouldReduceMotion ? 0 : 220)),
            ])
            replaceActivity(data)
            invalidateTodayProgress()
            if (!data.is_active) {
                toast.success(
                    showInactive ? `"${data.title}" se pausó.` : `"${data.title}" se pausó. La encuentras en Inactivas.`,
                    // Una de fecha ya vencida no se reactiva sin elegir fecha nueva
                    isExpired(data) ? undefined : { action: { label: 'Deshacer', onClick: () => undoPause(data) } }
                )
            }
        } catch (err) {
            console.error('Error al actualizar:', err)
            toast.error(describeError(err, `No se pudo ${activity.is_active ? 'pausar' : 'activar'} "${activity.title}". Inténtalo de nuevo.`))
        }
    }

    // "Deshacer" del aviso de pausa: la vuelve a activar tal como estaba
    const undoPause = async (activity) => {
        try {
            const { data } = await updateActivity(activity.id, { is_active: true })
            replaceActivity(data)
            invalidateTodayProgress()
        } catch (err) {
            console.error('Error al deshacer:', err)
            toast.error(describeError(err, `No se pudo reactivar "${activity.title}". Actívala desde Inactivas.`))
        }
    }

    const handleRescheduleConfirm = async (date) => {
        try {
            const { data } = await updateActivity(reschedulingActivity.id, {
                is_active: true,
                schedule: date
            })
            replaceActivity(data)
            setReschedulingActivity(null)
            invalidateTodayProgress()
        } catch (err) {
            console.error('Error al reprogramar:', err)
            toast.error(describeError(err, 'No se pudo reprogramar la actividad. Inténtalo de nuevo.'))
        }
    }

    const setPendingDelete = (ids, pending) => setPendingDeleteIds(prev => {
        const next = new Set(prev)
        ids.forEach(id => (pending ? next.add(id) : next.delete(id)))
        return next
    })

    // Eliminar: la tarjeta desaparece al instante y el aviso ofrece "Deshacer" unos segundos.
    // Solo cuando el aviso se cierra sin deshacer se borra de verdad en el servidor
    // (si se cierra la pestaña antes, no llega a borrarse).
    // Las que se eliminan seguidas comparten un solo aviso: cada nueva reinicia la cuenta
    // atrás, y "Deshacer" las recupera todas.
    const handleDelete = (activity) => {
        setPendingDelete([activity.id], true)
        if (editingId === activity.id) setEditingId(null)

        let batch = deleteBatchRef.current
        const joining = batch && isToastOpen(batch.toastId)
        if (!joining) {
            batch = { toastId: null, items: [] }
            deleteBatchRef.current = batch
        }
        batch.items.push(activity)

        const message = batch.items.length === 1
            ? `"${activity.title}" se eliminó, también de tu historial.`
            : `Se eliminaron ${batch.items.length} actividades, también de tu historial.`

        if (joining) {
            updateToast(batch.toastId, message)
            return
        }

        const closeBatch = () => {
            if (deleteBatchRef.current === batch) deleteBatchRef.current = null
        }
        batch.toastId = toast.success(message, {
            action: {
                label: 'Deshacer',
                onClick: () => {
                    closeBatch()
                    setPendingDelete(batch.items.map(a => a.id), false)
                },
            },
            onDismiss: () => {
                closeBatch()
                commitDeletes(batch.items)
            },
        })
    }

    const commitDeletes = async (items) => {
        const results = await Promise.allSettled(items.map(a => deleteActivity(a.id)))
        const deletedIds = items.filter((_, i) => results[i].status === 'fulfilled').map(a => a.id)
        const failed = items.filter((_, i) => results[i].status === 'rejected')

        if (deletedIds.length > 0) {
            setActivities(prev => prev.filter(a => !deletedIds.includes(a.id)))
            invalidateTodayProgress()
        }
        // Las que fallaron vuelven a la lista
        setPendingDelete(items.map(a => a.id), false)

        if (failed.length > 0) {
            const firstError = results.find(r => r.status === 'rejected').reason
            console.error('Error al eliminar:', firstError)
            toast.error(describeError(firstError, failed.length === 1
                ? `No se pudo eliminar "${failed[0].title}". Inténtalo de nuevo.`
                : `No se pudieron eliminar ${failed.length} actividades. Inténtalo de nuevo.`))
        }
    }

    if (loading) {
        return <FullPageLoader message="Cargando actividades..." />
    }

    // Grupos: lo que se repite, lo que ocurre un solo día y lo que está apagado
    const normalizedQuery = normalizeText(query.trim())
    const isSearching = normalizedQuery.length > 0
    const shown = activities.filter(a => !pendingDeleteIds.has(a.id))
    const visible = isSearching
        ? shown.filter(a =>
            normalizeText(a.title).includes(normalizedQuery) ||
            normalizeText(a.description || '').includes(normalizedQuery))
        : shown
    const routines = visible.filter(a => a.is_active && !isSpecificDate(a.schedule))
    const dated = visible
        .filter(a => a.is_active && isSpecificDate(a.schedule))
        .sort((a, b) => a.schedule.localeCompare(b.schedule))
    const inactive = visible.filter(a => !a.is_active)
    // Al buscar, las inactivas que coinciden se muestran siempre
    const inactiveOpen = showInactive || isSearching

    const renderActivity = (activity, index) => (
        <ActivityCard
            key={activity.id}
            activity={activity}
            index={index}
            isExpired={isExpired(activity)}
            isEditing={editingId === activity.id}
            onStartEdit={() => setEditingId(activity.id)}
            onSave={(updates) => handleSaveEdit(activity.id, updates)}
            onCancelEdit={() => setEditingId(null)}
            onToggle={() => handleToggleActive(activity)}
            onDelete={() => handleDelete(activity)}
            isTitleTaken={isTitleTaken}
        />
    )

    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] px-[var(--space-4)] py-[var(--space-6)] max-sm:pb-[var(--space-24)]">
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
                            className="flex items-center gap-[var(--space-2)] max-sm:min-h-11 flex-shrink-0 bg-[var(--color-accent)] text-[var(--color-zinc-950)] text-sm font-medium px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors-base"
                        >
                            <Plus className="w-4 h-4" strokeWidth={2.5} />
                            Nueva
                        </button>
                    </div>

                    <AnimatePresence>
                        {showForm && (
                            <NewActivityForm onCreate={handleCreate} onCancel={() => setShowForm(false)} isTitleTaken={isTitleTaken} />
                        )}
                    </AnimatePresence>

                    {loadError ? (
                        <ErrorState
                            title="No pudimos cargar tus actividades"
                            description={loadError}
                            onRetry={retryActivities}
                        />
                    ) : shown.length === 0 ? (
                        <EmptyState
                            icon={Sparkles}
                            title="No tienes actividades configuradas"
                            description='Agrega tu primera rutina o recordatorio con el botón "Nueva"'
                        />
                    ) : (
                        <>
                            {shown.length > SEARCH_THRESHOLD && (
                                <ActivitySearch query={query} onChange={setQuery} />
                            )}

                            {isSearching && visible.length === 0 ? (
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
                                        <ActivityGroup
                                            id={`${sectionId}-routines`}
                                            title="Rutinas"
                                            count={routines.length}
                                            description="Se repiten según su frecuencia"
                                        >
                                            <AnimatePresence mode="popLayout">{routines.map(renderActivity)}</AnimatePresence>
                                        </ActivityGroup>
                                    )}

                                    {dated.length > 0 && (
                                        <ActivityGroup
                                            id={`${sectionId}-dated`}
                                            title="Con fecha"
                                            count={dated.length}
                                            description="Aparecen un solo día, la más próxima primero"
                                        >
                                            <AnimatePresence mode="popLayout">{dated.map(renderActivity)}</AnimatePresence>
                                        </ActivityGroup>
                                    )}

                                    {inactive.length > 0 && (
                                        <ActivityGroup
                                            id={`${sectionId}-inactive`}
                                            title="Inactivas"
                                            count={inactive.length}
                                            collapsible
                                            open={inactiveOpen}
                                            locked={isSearching}
                                            onToggle={() => setShowInactive(prev => !prev)}
                                        >
                                            <AnimatePresence mode="popLayout">{inactive.map(renderActivity)}</AnimatePresence>
                                        </ActivityGroup>
                                    )}
                                </div>
                            )}
                        </>
                    )}

                    {reschedulingActivity && (
                        <RescheduleDialog
                            activity={reschedulingActivity}
                            onConfirm={handleRescheduleConfirm}
                            onClose={() => setReschedulingActivity(null)}
                        />
                    )}

                </div>
            </PageTransition>
        </div>
    )
}

export default Settings
