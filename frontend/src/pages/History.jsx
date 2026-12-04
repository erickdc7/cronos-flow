import { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react'
import { CalendarOff } from 'lucide-react'
import { getHistory, getHistoryByDate, getHistoryStats, toggleEntry, createHistoryDay } from '../lib/api'
import StatsSummary from '../components/StatsSummary'
import PageTransition from '../components/PageTransition'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import FullPageLoader from '../components/ui/FullPageLoader'
import DayList from '../components/history/DayList'
import DayDetail from '../components/history/DayDetail'
import MissingDays from '../components/history/MissingDays'
import { useAuth } from '../hooks/useAuth'
import { invalidateTodayProgress } from '../lib/todayProgress'
import { toISODate, shiftDate, EDIT_WINDOW_DAYS } from '../lib/dates'
import { describeError } from '../lib/errors'
import { toast } from '../lib/toast'

// Las gráficas (recharts + heatmap) se descargan solo al abrir Historial
const StatsSection = lazy(() => import('../components/StatsSection'))

const PAGE_SIZE = 7

const History = () => {
    const [logs, setLogs] = useState([])
    const [page, setPage] = useState(1)
    const [pagination, setPagination] = useState({
        page: 1,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false
    })
    const [selectedLog, setSelectedLog] = useState(null)
    const [selectedEntries, setSelectedEntries] = useState([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState(null)
    const [loadingDetail, setLoadingDetail] = useState(false)
    const [allStats, setAllStats] = useState([])
    const [reloadKey, setReloadKey] = useState(0)
    const logCountRef = useRef(0)
    // Día tocado cuyo detalle todavía está cargando
    const [pendingDate, setPendingDate] = useState(null)
    const [statsKey, setStatsKey] = useState(0)
    const [togglingId, setTogglingId] = useState(null)
    const [creatingDate, setCreatingDate] = useState(null)
    const { user } = useAuth()

    useEffect(() => {
        let ignore = false

        const fetchHistory = async () => {
            try {
                const { data } = await getHistory(page, PAGE_SIZE)
                if (ignore) return
                setLoadError(null)
                setLogs(data.logs)
                logCountRef.current = data.logs.length
                setPagination(data.pagination)
                // Si el día elegido ya no está en esta página, se deselecciona
                setSelectedLog(prev =>
                    prev && data.logs.some(log => log.date === prev.date) ? prev : null
                )
            } catch (err) {
                if (ignore) return
                console.error('Error al cargar historial:', err)
                const message = describeError(err, 'Inténtalo de nuevo en un momento.')
                setLoadError(message)
                // Si ya hay días en pantalla (cambio de página), se conservan y se avisa
                if (logCountRef.current > 0) toast.error(message)
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        fetchHistory()
        return () => { ignore = true }
    }, [page, reloadKey])

    const retryHistory = () => {
        setLoading(true)
        setReloadKey(key => key + 1)
    }

    useEffect(() => {
        let ignore = false

        const fetchStats = async () => {
            try {
                const { data } = await getHistoryStats()
                if (!ignore) setAllStats(data)
            } catch (err) {
                console.error('Error al cargar estadísticas:', err)
            }
        }

        fetchStats()

        // Recargar stats cuando el usuario vuelve a esta pestaña o página
        const handleVisibilityChange = () => {
            if (!document.hidden) fetchStats()
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)
        return () => {
            ignore = true
            document.removeEventListener('visibilitychange', handleVisibilityChange)
        }
    }, [statsKey])

    const handleSelectDay = async (date) => {
        // Tocar el día abierto lo cierra
        if (date === selectedLog?.date && !loadingDetail) {
            setSelectedLog(null)
            setSelectedEntries([])
            return
        }
        setPendingDate(date)
        setLoadingDetail(true)
        try {
            const { data } = await getHistoryByDate(date)
            setSelectedLog(data.log)
            setSelectedEntries(data.entries)
        } catch (err) {
            console.error('Error al cargar detalle:', err)
            toast.error(describeError(err, 'No se pudo cargar el detalle de ese día. Inténtalo de nuevo.'))
        } finally {
            setLoadingDetail(false)
            setPendingDate(null)
        }
    }

    // Corregir un día reciente: marcar o desmarcar una actividad desde el detalle
    const handleToggleEntry = async (entry) => {
        setTogglingId(entry.id)
        try {
            const { data } = await toggleEntry(entry.id)
            setSelectedEntries(prev => prev.map(e => e.id === data.id ? { ...e, done: data.done } : e))
            const delta = data.done ? 1 : -1
            setLogs(prev => prev.map(log =>
                log.date === selectedLog?.date ? { ...log, completed: log.completed + delta } : log
            ))
            setStatsKey(key => key + 1)
            if (selectedLog?.date === toISODate()) invalidateTodayProgress()
        } catch (err) {
            console.error('Error al corregir el día:', err)
            toast.error(describeError(err, `No se pudo actualizar "${entry.title}". Inténtalo de nuevo.`))
        } finally {
            setTogglingId(null)
        }
    }

    // Días recientes sin registro (desde que existe la cuenta), del más reciente al más antiguo
    const accountCreatedAt = user?.created_at
    const missingDates = useMemo(() => {
        const today = toISODate()
        const registered = new Set(allStats.map(d => d.date))
        const accountStart = accountCreatedAt ? toISODate(new Date(accountCreatedAt)) : null
        const dates = []
        for (let ago = 1; ago <= EDIT_WINDOW_DAYS; ago++) {
            const date = shiftDate(today, -ago)
            if (accountStart && date < accountStart) break
            if (!registered.has(date)) dates.push(date)
        }
        return dates
    }, [allStats, accountCreatedAt])

    const handleCreateDay = async (date) => {
        setCreatingDate(date)
        try {
            const { data } = await createHistoryDay(date)
            setSelectedLog(data.log)
            setSelectedEntries(data.entries)
            setStatsKey(key => key + 1)
            setPage(1)
            setReloadKey(key => key + 1)
        } catch (err) {
            console.error('Error al registrar el día:', err)
            toast.error(describeError(err, 'No se pudo registrar ese día. Inténtalo de nuevo.'))
        } finally {
            setCreatingDate(null)
        }
    }

    const handlePreviousPage = () => {
        if (!pagination.hasPreviousPage) return
        setLoading(true)
        setPage(prev => Math.max(prev - 1, 1))
    }

    const handleNextPage = () => {
        if (!pagination.hasNextPage) return
        setLoading(true)
        setPage(prev => prev + 1)
    }

    if (loading && logs.length === 0) {
        return <FullPageLoader message="Cargando historial..." />
    }

    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] px-[var(--space-4)] py-[var(--space-6)] max-sm:pb-[var(--space-24)]">
            <PageTransition>
                <div className="max-w-4xl mx-auto">

                    <h1 className="text-[var(--color-text-primary)] text-2xl font-semibold tracking-tight mb-[var(--space-6)]">Historial</h1>

                    {allStats.length > 0 && <StatsSummary stats={allStats} />}

                    {page === 1 && !loadError && (
                        <MissingDays dates={missingDates} creatingDate={creatingDate} onCreate={handleCreateDay} />
                    )}

                    {logs.length === 0 && loadError ? (
                        <ErrorState
                            title="No pudimos cargar tu historial"
                            description={loadError}
                            onRetry={retryHistory}
                            retrying={loading}
                        />
                    ) : logs.length === 0 ? (
                        <EmptyState
                            icon={CalendarOff}
                            title="Aún no hay días registrados"
                            description="Cuando completes tu primer día, aparecerá aquí"
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-[var(--space-5)]">

                            <DayList
                                logs={logs}
                                pagination={pagination}
                                loading={loading}
                                selectedDate={pendingDate ?? selectedLog?.date}
                                inlineDetail={
                                    <DayDetail
                                        inline
                                        log={selectedLog}
                                        entries={selectedEntries}
                                        loading={loadingDetail}
                                        onToggleEntry={handleToggleEntry}
                                        togglingId={togglingId}
                                    />
                                }
                                onSelect={handleSelectDay}
                                onPrevious={handlePreviousPage}
                                onNext={handleNextPage}
                            />

                            <DayDetail
                                log={selectedLog}
                                entries={selectedEntries}
                                loading={loadingDetail}
                                onToggleEntry={handleToggleEntry}
                                togglingId={togglingId}
                            />

                        </div>
                    )}
                    {/* Stats Section */}
                    {allStats.length > 0 && (
                        <Suspense fallback={<LoadingSpinner message="Cargando estadísticas..." />}>
                            <StatsSection stats={allStats} />
                        </Suspense>
                    )}

                </div>
            </PageTransition>
        </div>
    )
}

export default History
