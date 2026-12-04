// Utilidades compartidas por las rutas que trabajan con días y sus actividades
const supabase = require('./supabase')
const { matchesSchedule } = require('./schedule')

// Fecha de hoy (YYYY-MM-DD) en la zona horaria del usuario
const todayIn = (timezone) => new Date().toLocaleDateString('en-CA', { timeZone: timezone })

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
}
