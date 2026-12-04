import { useState, useMemo, useSyncExternalStore } from 'react'
import CalendarHeatmap from 'react-calendar-heatmap'
import 'react-calendar-heatmap/dist/styles.css'
import { BarChart, Bar, LineChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Flame, BarChart3, TrendingUp } from 'lucide-react'
import { toISODate } from '../lib/dates'

const tabs = [
    { id: 'heatmap', label: 'Actividad', icon: Flame },
    { id: 'bar', label: 'Progreso', icon: BarChart3 },
    { id: 'line', label: 'Tendencia', icon: TrendingUp },
]

// Etiquetas del heatmap en español (la librería trae inglés por defecto)
const MONTH_LABELS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const WEEKDAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

// Read CSS variable values at runtime
const getCSSColor = (varName) => {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim()
}

// Responsive breakpoint hook (sm: 640, lg: 1024), leído del ancho de la ventana
const subscribeToResize = (callback) => {
    window.addEventListener('resize', callback)
    return () => window.removeEventListener('resize', callback)
}

const getScreenSize = () => {
    const width = window.innerWidth
    if (width < 640) return 'mobile'
    if (width < 1024) return 'tablet'
    return 'desktop'
}

const useScreenSize = () => useSyncExternalStore(subscribeToResize, getScreenSize)

// Tooltips de recharts: definidos fuera del componente para que no se recreen en cada render
const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null
    return (
        <div className="bg-[var(--color-zinc-900)] border border-[var(--color-border)] rounded-[var(--radius-lg)] px-[var(--space-3)] py-[var(--space-2)] shadow-lg">
            <p className="text-[var(--color-text-tertiary)] text-xs font-medium mb-[var(--space-1)]">{label}</p>
            {payload.map((entry) => (
                <p key={entry.dataKey} className="text-xs" style={{ color: entry.color }}>
                    {entry.name}: <span className="font-mono font-medium">{entry.value}</span>
                </p>
            ))}
        </div>
    )
}

const LineTooltip = ({ active, payload, label, color }) => {
    if (!active || !payload || !payload.length) return null
    return (
        <div className="bg-[var(--color-zinc-900)] border border-[var(--color-border)] rounded-[var(--radius-lg)] px-[var(--space-3)] py-[var(--space-2)] shadow-lg">
            <p className="text-[var(--color-text-tertiary)] text-xs font-medium mb-[var(--space-1)]">{label}</p>
            <p className="text-xs" style={{ color }}>
                Completado: <span className="font-mono font-medium">{payload[0].value}%</span>
            </p>
        </div>
    )
}

const StatsSection = ({ stats }) => {
    const [activeTab, setActiveTab] = useState('heatmap')
    const screen = useScreenSize()

    // Datos del mapa. La librería convierte las fechas con new Date(): un texto
    // 'YYYY-MM-DD' lo leería como medianoche UTC (el día anterior en América), así que
    // se le pasa la fecha local al mediodía, que además aguanta cambios de horario.
    const heatmapData = useMemo(() => {
        return stats.map(day => ({
            date: new Date(day.date + 'T12:00:00'),
            dateStr: day.date,
            count: day.total > 0 ? Math.round((day.completed / day.total) * 100) : 0,
        }))
    }, [stats])

    // Rango del mapa: termina hoy (la librería incluye el último día)
    const todayStr = toISODate()
    const heatmapEndDate = new Date(todayStr + 'T12:00:00')

    // Heatmap start date: mobile = 3 months, otherwise = 1 year
    const heatmapStartDate = useMemo(() => {
        const start = new Date(todayStr + 'T00:00:00')
        if (screen === 'mobile') {
            start.setMonth(start.getMonth() - 3)
        } else {
            start.setFullYear(start.getFullYear() - 1)
        }
        return start
    }, [todayStr, screen])

    // Classify heatmap values for color scale
    const classForValue = (value) => {
        if (!value || value.count === 0) return 'color-empty'
        if (value.count <= 25) return 'color-scale-1'
        if (value.count <= 50) return 'color-scale-2'
        if (value.count <= 75) return 'color-scale-3'
        return 'color-scale-4'
    }

    // Tooltip for heatmap
    const titleForValue = (value) => {
        if (!value || !value.dateStr) return 'Sin datos'
        const date = new Date(value.dateStr + 'T00:00:00')
        const formatted = date.toLocaleDateString('es-PE', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
        })
        return `${formatted}: ${value.count}% completado`
    }

    // Responsive data slice counts
    const barCount = screen === 'mobile' ? 4 : 14
    const lineCount = screen === 'mobile' ? 3 : screen === 'tablet' ? 7 : 10

    // Prepare bar chart data
    const barData = useMemo(() => {
        const sliced = stats.slice(-barCount)
        return sliced.map(day => {
            const date = new Date(day.date + 'T00:00:00')
            return {
                date: date.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }),
                Completadas: day.completed,
                Total: day.total,
            }
        })
    }, [stats, barCount])

    // Prepare line chart data
    const lineData = useMemo(() => {
        const sliced = stats.slice(-lineCount)
        return sliced.map(day => {
            const date = new Date(day.date + 'T00:00:00')
            return {
                date: date.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }),
                fullDate: day.date,
                porcentaje: day.total > 0 ? Math.round((day.completed / day.total) * 100) : 0,
            }
        })
    }, [stats, lineCount])

    // Colors from CSS vars (resolved at render time)
    const accentColor = getCSSColor('--color-accent') || '#10b981'
    const accentHover = getCSSColor('--color-accent-hover') || '#34d399'
    const zinc700 = getCSSColor('--color-zinc-700') || '#3f3f46'
    const zinc800 = getCSSColor('--color-zinc-800') || '#27272a'
    const textDisabled = getCSSColor('--color-text-disabled') || '#71717a'

    return (
        <div className="mt-[var(--space-12)]">
            <h2 className="text-[var(--color-text-primary)] text-lg font-semibold tracking-tight mb-[var(--space-4)]">
                Estadísticas
            </h2>

            {/* Tabs */}
            <div className="flex items-center gap-[var(--space-1)] mb-[var(--space-5)] bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-lg)] p-[var(--space-1)] w-fit">
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`
                            flex items-center gap-[var(--space-2)] max-sm:min-h-11 px-[var(--space-3)] py-[var(--space-2)] rounded-[var(--radius-md)] text-xs font-medium transition-colors-base
                            ${activeTab === id
                                ? 'bg-[var(--color-bg-nav-active)] text-[var(--color-text-primary)]'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
                            }
                        `}
                        aria-pressed={activeTab === id}
                    >
                        <Icon className="w-3.5 h-3.5" strokeWidth={activeTab === id ? 2 : 1.5} />
                        <span>{label}</span>
                    </button>
                ))}
            </div>

            {/* Chart content */}
            <div className="bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-5)] overflow-x-auto">

                {/* Heatmap */}
                {activeTab === 'heatmap' && (
                    <div className="heatmap-container">
                        <CalendarHeatmap
                            startDate={heatmapStartDate}
                            endDate={heatmapEndDate}
                            values={heatmapData}
                            classForValue={classForValue}
                            titleForValue={titleForValue}
                            showWeekdayLabels
                            monthLabels={MONTH_LABELS}
                            weekdayLabels={WEEKDAY_LABELS}
                            gutterSize={3}
                        />
                        {/* Legend */}
                        <div className="flex items-center justify-end gap-[var(--space-2)] mt-[var(--space-3)]">
                            <span className="text-[var(--color-text-disabled)] text-[10px]">Menos</span>
                            <div className="flex gap-[var(--space-1)]">
                                <div className="w-[10px] h-[10px] rounded-[2px] bg-[var(--color-zinc-800)]" />
                                <div className="w-[10px] h-[10px] rounded-[2px] bg-[var(--color-emerald-950)]" />
                                <div className="w-[10px] h-[10px] rounded-[2px] bg-[var(--color-emerald-500-50)]" />
                                <div className="w-[10px] h-[10px] rounded-[2px] bg-[var(--color-emerald-500)]" />
                                <div className="w-[10px] h-[10px] rounded-[2px] bg-[var(--color-emerald-400)]" />
                            </div>
                            <span className="text-[var(--color-text-disabled)] text-[10px]">Más</span>
                        </div>
                    </div>
                )}

                {/* Bar Chart */}
                {activeTab === 'bar' && (
                    <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} barGap={2}>
                                <CartesianGrid strokeDasharray="3 3" stroke={zinc800} vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: textDisabled, fontSize: 11 }}
                                    axisLine={{ stroke: zinc800 }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: textDisabled, fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    allowDecimals={false}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(39, 39, 42, 0.4)' }} />
                                <Bar dataKey="Total" fill={zinc700} radius={[4, 4, 0, 0]} maxBarSize={28} />
                                <Bar dataKey="Completadas" fill={accentColor} radius={[4, 4, 0, 0]} maxBarSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Line Chart */}
                {activeTab === 'line' && (
                    <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={lineData}>
                                <defs>
                                    <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={accentColor} stopOpacity={0.15} />
                                        <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={zinc800} vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: textDisabled, fontSize: 11 }}
                                    axisLine={{ stroke: zinc800 }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: textDisabled, fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    domain={[0, 100]}
                                    tickFormatter={(v) => `${v}%`}
                                />
                                <Tooltip content={<LineTooltip color={accentHover} />} />
                                <Area
                                    type="monotone"
                                    dataKey="porcentaje"
                                    stroke="none"
                                    fill="url(#lineGradient)"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="porcentaje"
                                    stroke={accentHover}
                                    strokeWidth={2}
                                    dot={{ fill: accentColor, stroke: accentHover, strokeWidth: 2, r: 3 }}
                                    activeDot={{ fill: accentHover, stroke: accentHover, strokeWidth: 2, r: 5 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>
        </div>
    )
}

export default StatsSection
