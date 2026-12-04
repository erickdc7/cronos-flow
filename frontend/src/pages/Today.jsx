import { useState, useEffect } from 'react'
import { LayoutGroup, useReducedMotion } from 'motion/react'
import confetti from 'canvas-confetti'
import { Link } from 'react-router-dom'
import { Plus, ListChecks } from 'lucide-react'
import { getToday, addTempEntry, getStreaks, getActivities } from '../lib/api'
import ActivityItem from '../components/ActivityItem'
import UpcomingReminders from '../components/UpcomingReminders'
import ProgressRing from '../components/ProgressRing'
import PageTransition from '../components/PageTransition'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { describeError } from '../lib/errors'
import { toast } from '../lib/toast'
import { setTodayProgress } from '../lib/todayProgress'
import FullPageLoader from '../components/ui/FullPageLoader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { toISODate } from '../lib/dates'

// canvas-confetti dibuja en un <canvas> y no entiende var(): se leen los colores ya resueltos
const fireConfetti = () => {
    const root = getComputedStyle(document.documentElement)
    const getColor = (varName) => root.getPropertyValue(varName).trim()

    confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: [
            getColor('--color-accent'),
            getColor('--color-accent-hover'),
            getColor('--color-emerald-300'),
            getColor('--color-emerald-200')
        ]
    })
}

// Pendientes primero y luego hechas; dentro de cada grupo, por nombre
const sortEntries = (list) => [...list].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    return a.title.localeCompare(b.title)
})

const Today = () => {
    const [log, setLog] = useState(null)
    const shouldReduceMotion = useReducedMotion()
    const [entries, setEntries] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [showTempForm, setShowTempForm] = useState(false)
    const [tempTitle, setTempTitle] = useState('')
    const [addingTemp, setAddingTemp] = useState(false)
    const [streaks, setStreaks] = useState({})
    const [activities, setActivities] = useState([])
    const [reloadKey, setReloadKey] = useState(0)

    // Stats
    const completed = entries.filter(e => e.done).length
    const total = entries.length
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

    // Carga del día. reloadKey permite reintentar; las respuestas viejas se ignoran.
    useEffect(() => {
        let ignore = false

        const fetchToday = async () => {
            try {
                const { data } = await getToday()
                if (ignore) return
                setError(null)
                setLog(data.log)
                setEntries(sortEntries(data.entries))
            } catch (err) {
                if (ignore) return
                console.error(err)
                setError(describeError(err, 'Inténtalo de nuevo en un momento.'))
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        fetchToday()
        return () => { ignore = true }
    }, [reloadKey])

    const retryToday = () => {
        setLoading(true)
        setError(null)
        setReloadKey(key => key + 1)
    }

    // El header muestra el progreso del día: se publica cada vez que cambia
    useEffect(() => {
        if (log) setTodayProgress({ completed, total })
    }, [completed, total, log])

    // Rachas por actividad: es un dato secundario, si falla el día se usa igual
    useEffect(() => {
        let cancelled = false
        getStreaks()
            .then(({ data }) => {
                if (cancelled) return
                setStreaks(Object.fromEntries(data.map(s => [s.activity_id, s.streak])))
            })
            .catch((err) => console.error('Error al cargar rachas:', err))
        // Para "Próximamente": también secundario
        getActivities()
            .then(({ data }) => { if (!cancelled) setActivities(data || []) })
            .catch((err) => console.error('Error al cargar próximas actividades:', err))
        return () => { cancelled = true }
    }, [])

    useEffect(() => {
        if (total === 0 || !log) return

        const storageKey = `confetti_shown_${log.user_id}_${toISODate()}`
        const alreadyShown = localStorage.getItem(storageKey) === 'true'

        if (completed === total && !alreadyShown) {
            localStorage.setItem(storageKey, 'true')
            if (!shouldReduceMotion) fireConfetti()
        }
    }, [completed, total, log, shouldReduceMotion])

    const handleUpdate = (updatedEntry) => {
        setEntries(prev => {
            const updated = prev.map(e => e.id === updatedEntry.id ? updatedEntry : e)
            return sortEntries(updated)
        })
    }

    const handleDelete = (deletedId) => {
        setEntries(prev => prev.filter(e => e.id !== deletedId))
    }

    const handleAddTemp = async (e) => {
        e.preventDefault()
        if (!tempTitle.trim()) return
        setAddingTemp(true)
        try {
            const { data } = await addTempEntry(log.id, tempTitle.trim())
            setEntries(prev => [...prev, data])
            setTempTitle('')
            setShowTempForm(false)
        } catch (err) {
            console.error('Error al agregar actividad temporal:', err)
            toast.error(describeError(err, 'No se pudo agregar la actividad. Inténtalo de nuevo.'))
        } finally {
            setAddingTemp(false)
        }
    }

    // Formatted date
    const today = new Date()
    const dateLabel = today.toLocaleDateString('es-PE', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })

    if (loading) {
        return (
            <FullPageLoader message="Cargando tu día..." />
        )
    }

    if (error) {
        return (
            <div className="min-h-[100dvh] bg-[var(--color-bg)] px-[var(--space-4)] py-[var(--space-6)] max-sm:pb-[var(--space-24)]">
                <div className="max-w-2xl mx-auto">
                    <ErrorState
                        title="No pudimos cargar tu día"
                        description={error}
                        onRetry={retryToday}
                    />
                </div>
            </div>
        )
    }



    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] px-[var(--space-4)] py-[var(--space-6)] max-sm:pb-[var(--space-24)]">
            <PageTransition>
                <div className="max-w-2xl mx-auto">

                    {/* Day header */}
                    <div className="mb-[var(--space-8)]">
                        <div className="flex items-start justify-between gap-[var(--space-4)]">
                            <div className="flex-1">
                                <p className="text-[var(--color-text-disabled)] text-xs font-medium uppercase tracking-wide mb-[var(--space-1)] capitalize">{dateLabel}</p>
                                <h1 className="text-[var(--color-text-primary)] text-2xl font-semibold tracking-tight">Tu día</h1>

                                {/* El anillo ya muestra el porcentaje: aquí basta la cuenta en texto */}
                                {total > 0 && (
                                    <p className="text-[var(--color-text-muted)] text-sm mt-[var(--space-1)] tabular-nums">
                                        {completed < total
                                            ? `${completed} de ${total} hechas`
                                            : total === 1 ? 'Completaste tu actividad' : `Completaste las ${total}`}
                                    </p>
                                )}
                            </div>

                            {/* Progress ring */}
                            {total > 0 && (
                                <ProgressRing percentage={percentage} size={72} strokeWidth={5} />
                            )}
                        </div>
                    </div>

                    {/* Activity list */}
                    {entries.length === 0 ? (
                        <EmptyState
                            icon={ListChecks}
                            title="No tienes actividades para hoy"
                            description="Crea una rutina y aparecerá aquí cada día que toque. Para algo puntual de hoy, usa el botón de abajo."
                            action={
                                <Link
                                    to="/settings"
                                    state={{ openNewActivity: true }}
                                    className="inline-flex items-center gap-[var(--space-2)] max-sm:min-h-11 rounded-[var(--radius-lg)] bg-[var(--color-accent)] text-[var(--color-zinc-950)] hover:bg-[var(--color-accent-hover)] text-sm font-medium px-[var(--space-4)] py-[var(--space-2)] transition-colors-base"
                                >
                                    <Plus className="w-4 h-4" strokeWidth={2} />
                                    Crear una rutina
                                </Link>
                            }
                        />
                    ) : (
                        <LayoutGroup>
                            <div className="flex flex-col gap-[var(--space-3)] mb-[var(--space-5)]">
                                {entries.map((entry, index) => (
                                    <ActivityItem
                                        key={entry.id}
                                        entry={entry}
                                        streak={entry.activity_id ? streaks[entry.activity_id] : undefined}
                                        onUpdate={handleUpdate}
                                        onDelete={handleDelete}
                                        index={index}
                                    />
                                ))}
                            </div>
                        </LayoutGroup>
                    )}

                    {/* Add temporary activity */}
                    {showTempForm ? (
                        <form onSubmit={handleAddTemp} className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-4)]">
                            <p className="text-[var(--color-text-disabled)] text-xs mb-[var(--space-3)] font-medium">
                                Esta actividad solo aparecerá hoy
                            </p>
                            <Input
                                type="text"
                                value={tempTitle}
                                onChange={(e) => setTempTitle(e.target.value)}
                                placeholder="Nombre de la actividad..."
                                aria-label="Nombre de la actividad solo para hoy"
                                required
                                autoFocus
                                maxLength={50}
                                className="mb-[var(--space-3)]"
                            />
                            <div className="flex gap-[var(--space-2)]">
                                <Button variant="primary" size="md"
                                    type="submit"
                                    disabled={addingTemp}
                                >
                                    Agregar
                                </Button>
                                <Button variant="ghost" size="md"
                                    type="button"
                                    onClick={() => {
                                        setShowTempForm(false)
                                        setTempTitle('')
                                    }}
                                >
                                    Cancelar
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <button
                            onClick={() => setShowTempForm(true)}
                            className="w-full flex items-center justify-center gap-[var(--space-2)] border border-dashed border-[var(--color-zinc-800)] hover:border-[var(--color-border-hover)] text-[var(--color-text-disabled)] hover:text-[var(--color-text-muted)] rounded-[var(--radius-xl)] py-[var(--space-3)] min-h-12 text-sm transition-colors-base hover:bg-[var(--color-bg-elevated)]"
                        >
                            <Plus className="w-4 h-4" strokeWidth={2} />
                            Agregar actividad solo para hoy
                        </button>
                    )}

                    <UpcomingReminders activities={activities} />

                </div>
            </PageTransition>
        </div>
    )
}

export default Today
