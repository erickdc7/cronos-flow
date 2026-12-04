import { Link } from 'react-router-dom'
import { CalendarClock } from 'lucide-react'
import { isSpecificDate } from '../lib/schedule'
import { toISODate, shiftDate, formatShortDate, capitalizeFirst } from '../lib/dates'

// Cuántos días por delante se muestran en Hoy
const UPCOMING_DAYS = 7

const DAY_MS = 24 * 60 * 60 * 1000
const daysUntil = (date, today) =>
    Math.round((new Date(date + 'T12:00:00') - new Date(today + 'T12:00:00')) / DAY_MS)

const whenLabel = (days) => (days === 1 ? 'mañana' : `en ${days} días`)

// "Próximamente": actividades con fecha de los próximos días, para no tener que ir a
// Actividades a ver qué viene. Las rutinas no se listan: ya se sabe cuándo tocan.
const UpcomingReminders = ({ activities }) => {
    const today = toISODate()
    const limit = shiftDate(today, UPCOMING_DAYS)

    const upcoming = activities
        .filter(a => a.is_active && isSpecificDate(a.schedule) && a.schedule > today && a.schedule <= limit)
        .sort((a, b) => a.schedule.localeCompare(b.schedule) || a.title.localeCompare(b.title))

    if (upcoming.length === 0) return null

    return (
        <section aria-labelledby="upcoming-title" className="mt-[var(--space-10)]">
            <div className="flex items-baseline justify-between gap-[var(--space-3)] mb-[var(--space-3)]">
                <h2 id="upcoming-title" className="text-[var(--color-text-secondary)] text-sm font-semibold">
                    Próximamente
                </h2>
                <Link
                    to="/settings"
                    className="text-[var(--color-text-disabled)] hover:text-[var(--color-text-muted)] text-xs transition-colors-base"
                >
                    Ver actividades
                </Link>
            </div>
            <ul className="flex flex-col gap-[var(--space-2)]">
                {upcoming.map(activity => {
                    const days = daysUntil(activity.schedule, today)
                    return (
                        <li
                            key={activity.id}
                            className="flex items-center gap-[var(--space-3)] rounded-[var(--radius-xl)] border border-[var(--color-border)] px-[var(--space-4)] py-[var(--space-3)]"
                        >
                            <CalendarClock className="w-4 h-4 flex-shrink-0 text-[var(--color-text-disabled)]" strokeWidth={1.5} aria-hidden="true" />
                            <span className="flex-1 min-w-0 break-words text-sm text-[var(--color-text-tertiary)]">{activity.title}</span>
                            <span className="flex-shrink-0 text-right text-xs text-[var(--color-text-disabled)]">
                                {capitalizeFirst(formatShortDate(activity.schedule))}
                                <span className="block text-[var(--color-text-muted)]">{whenLabel(days)}</span>
                            </span>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}

export default UpcomingReminders
