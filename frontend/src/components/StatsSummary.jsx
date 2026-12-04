import { useMemo } from 'react'
import { summarizeStats } from '../lib/stats'

const days = (n) => `${n} ${n === 1 ? 'día' : 'días'}`

// Resumen de constancia: cuatro cifras en una sola franja, sin tarjetas.
const StatsSummary = ({ stats }) => {
    const summary = useMemo(() => summarizeStats(stats), [stats])

    const delta = summary.last7Delta
    const deltaText = delta === null
        ? null
        : delta === 0
            ? 'igual que la semana anterior'
            : `${delta > 0 ? '+' : '−'}${Math.abs(delta)} pts frente a la semana anterior`

    const items = [
        {
            label: 'Racha actual',
            value: days(summary.currentStreak),
            hint: summary.currentStreak > 0
                ? 'seguidos con algo completado'
                : 'completa algo hoy para empezar',
        },
        {
            label: 'Mejor racha',
            value: days(summary.bestStreak),
            hint: summary.currentStreak > 0 && summary.currentStreak === summary.bestStreak
                ? 'es la actual'
                : 'tu récord hasta ahora',
        },
        {
            label: 'Últimos 7 días',
            value: summary.last7Pct === null ? '—' : `${summary.last7Pct}%`,
            hint: summary.last7Pct === null
                ? 'sin registros esta semana'
                : deltaText || 'de lo programado',
            hintClass: delta > 0
                ? 'text-[var(--color-accent-text)]'
                : delta < 0
                    ? 'text-[var(--color-warning-text)]'
                    : undefined,
        },
        {
            label: 'Días completos',
            value: String(summary.perfectDays),
            hint: `de ${days(summary.totalDays)} registrados`,
        },
    ]

    return (
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-[var(--space-6)] gap-y-[var(--space-5)] border-y border-[var(--color-border)] py-[var(--space-5)] mb-[var(--space-8)]">
            {items.map(({ label, value, hint, hintClass }) => (
                <div key={label} className="min-w-0">
                    <dt className="text-[var(--color-text-muted)] text-xs">{label}</dt>
                    <dd className="mt-[var(--space-1)]">
                        <span className="block font-mono text-xl text-[var(--color-text-primary)] tabular-nums tracking-tight">
                            {value}
                        </span>
                        <span className={`block text-xs mt-[var(--space-1)] ${hintClass || 'text-[var(--color-text-disabled)]'}`}>
                            {hint}
                        </span>
                    </dd>
                </div>
            ))}
        </dl>
    )
}

export default StatsSummary
