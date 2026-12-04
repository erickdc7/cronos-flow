import { CalendarPlus } from 'lucide-react'
import { formatShortDate, capitalizeFirst } from '../../lib/dates'

// Días recientes sin registro (no se abrió la app). Se pueden registrar para
// marcar lo que sí se hizo y no perder la racha por un olvido.
const MissingDays = ({ dates, creatingDate, onCreate }) => {
    if (dates.length === 0) return null

    return (
        <section
            aria-labelledby="missing-days-title"
            className="mb-[var(--space-5)] rounded-[var(--radius-xl)] border border-dashed border-[var(--color-border)] p-[var(--space-4)]"
        >
            <h2 id="missing-days-title" className="text-[var(--color-text-secondary)] text-sm font-semibold">
                Días sin registro
            </h2>
            <p className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-1)] mb-[var(--space-3)]">
                Esos días no abriste la app. Regístralos para marcar lo que sí hiciste.
            </p>
            <div className="flex flex-wrap gap-[var(--space-2)]">
                {dates.map(date => (
                    <button
                        key={date}
                        type="button"
                        onClick={() => onCreate(date)}
                        disabled={Boolean(creatingDate)}
                        className="inline-flex items-center gap-[var(--space-2)] max-sm:min-h-11 px-[var(--space-3)] py-[var(--space-2)] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-xs font-medium text-[var(--color-text-tertiary)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-secondary)] transition-colors-base disabled:opacity-60"
                    >
                        <CalendarPlus className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                        {creatingDate === date ? 'Registrando...' : capitalizeFirst(formatShortDate(date))}
                    </button>
                ))}
            </div>
        </section>
    )
}

export default MissingDays
