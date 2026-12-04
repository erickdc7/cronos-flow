// Resumen de constancia a partir de los días registrados
// (cada día: { date: 'YYYY-MM-DD', completed, total }, en orden ascendente).
import { toISODate } from './dates'

const DAY_MS = 24 * 60 * 60 * 1000

const dayDiff = (a, b) =>
    Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / DAY_MS)

const percentOf = (days) => {
    const total = days.reduce((sum, d) => sum + d.total, 0)
    if (total === 0) return null
    const completed = days.reduce((sum, d) => sum + d.completed, 0)
    return Math.round((completed / total) * 100)
}

export const summarizeStats = (stats) => {
    const today = toISODate()
    const days = [...stats].sort((a, b) => a.date.localeCompare(b.date))

    // Rachas de "días activos": días seguidos con al menos una actividad completada
    let best = 0
    let run = 0
    let previousDate = null
    for (const day of days) {
        const isConsecutive = previousDate && dayDiff(previousDate, day.date) === 1
        // El día en curso sin nada marcado todavía no rompe la racha
        if (day.date === today && day.completed === 0) break

        if (day.completed > 0) {
            run = isConsecutive ? run + 1 : 1
        } else {
            run = 0
        }
        if (run > best) best = run
        previousDate = day.date
    }

    // La racha actual solo cuenta si llega hasta hoy o hasta ayer
    const lastCounted = previousDate
    const current = lastCounted && dayDiff(lastCounted, today) <= 1 ? run : 0

    // Promedios por ventana de calendario sobre días ya terminados (hoy todavía está en curso):
    // "últimos 7 días" son las 7 fechas anteriores a hoy, no los 7 últimos días con registro
    const inWindow = (fromDaysAgo, toDaysAgo) => days.filter(d => {
        const ago = dayDiff(d.date, today)
        return ago >= toDaysAgo && ago <= fromDaysAgo
    })
    const last7 = inWindow(7, 1)
    const previous7 = inWindow(14, 8)
    const last30 = inWindow(30, 1)

    const last7Pct = percentOf(last7)
    const previous7Pct = percentOf(previous7)

    return {
        currentStreak: current,
        bestStreak: best,
        last7Pct,
        last7Delta: last7Pct !== null && previous7Pct !== null ? last7Pct - previous7Pct : null,
        last30Pct: percentOf(last30),
        perfectDays: days.filter(d => d.total > 0 && d.completed === d.total).length,
        totalDays: days.length,
    }
}
