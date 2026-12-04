// Utilidades compartidas por las rutas que trabajan con días y sus actividades
const supabase = require('./supabase')
const { matchesSchedule } = require('./schedule')

// Fecha de hoy (YYYY-MM-DD) en la zona horaria del usuario
const todayIn = (timezone) => new Date().toLocaleDateString('en-CA', { timeZone: timezone })

// Cuántos días atrás se pueden corregir (marcar/desmarcar o registrar un día olvidado)
const EDIT_WINDOW_DAYS = 7

// Días entre dos fechas YYYY-MM-DD (b - a)
const daysBetween = (a, b) =>
    Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000)

// Hoy o uno de los últimos EDIT_WINDOW_DAYS días
const isEditableDate = (date, today) => {
    const ago = daysBetween(date, today)
    return ago >= 0 && ago <= EDIT_WINDOW_DAYS
}

// Fecha (YYYY-MM-DD) de un timestamp en la zona horaria del usuario
const dateIn = (timestamp, timezone) =>
    new Date(timestamp).toLocaleDateString('en-CA', { timeZone: timezone })

// Actividades del usuario indexadas por id (para saber su frecuencia y si siguen activas)
const fetchActivityMap = async (userId) => {
    const { data: activities } = await supabase
        .from('activities')
        .select('id, schedule, is_active')
        .eq('user_id', userId)

    return new Map((activities || []).map(a => [a.id, a]))
}

// Entradas que cuentan para un día del historial:
// - las temporales, siempre
// - las de una actividad que tocaba ese día según su frecuencia
// - hoy (o días futuros) solo si la actividad sigue activa; los días pasados se respetan tal cual
const filterVisibleEntries = (entries, activityMap, date, today) => {
    const isPast = date < today
    return (entries || []).filter(entry => {
        if (entry.is_temp) return true
        if (!entry.activity_id) return false
        const activity = activityMap.get(entry.activity_id)
        if (!activity) return false
        if (!isPast && !activity.is_active) return false
        return matchesSchedule(activity.schedule || 'daily', date)
    })
}

// Totales de un día: cuántas entradas había y cuántas se completaron
const countEntries = (entries) => ({
    total: entries.length,
    completed: entries.filter(e => e.done).length,
})

module.exports = {
    todayIn, fetchActivityMap, filterVisibleEntries, countEntries,
    EDIT_WINDOW_DAYS, daysBetween, isEditableDate, dateIn,
}
