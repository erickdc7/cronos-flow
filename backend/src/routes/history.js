const express = require('express')
const router = express.Router()
const supabase = require('../lib/supabase')
const { matchesSchedule } = require('../lib/schedule')
const { isValidDateString } = require('../lib/validate')
const {
    todayIn, fetchActivityMap, filterVisibleEntries, countEntries,
    isEditableDate, dateIn, EDIT_WINDOW_DAYS,
} = require('../lib/days')

// Día siguiente de una fecha YYYY-MM-DD (en UTC para no depender de la zona del servidor)
const nextDay = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00Z')
    d.setUTCDate(d.getUTCDate() + 1)
    return d.toISOString().slice(0, 10)
}

// GET /api/history — traer lista de todos los días registrados (paginado)
router.get('/', async (req, res) => {
    const userId = req.user.id
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 7, 1), 31)
    const from = (page - 1) * limit
    const to = from + limit - 1

    try {
        // Una sola consulta trae los días de la página con sus entradas
        const { data: logs, error, count } = await supabase
            .from('daily_logs')
            .select('*, log_entries(done, is_temp, activity_id)', { count: 'exact' })
            .eq('user_id', userId)
            .order('date', { ascending: false })
            .range(from, to)

        if (error) throw error

        const activityMap = await fetchActivityMap(userId)
        const today = todayIn(req.timezone)

        const logsWithStats = logs.map(({ log_entries: entries, ...log }) => ({
            ...log,
            ...countEntries(filterVisibleEntries(entries, activityMap, log.date, today))
        }))

        res.json({
            logs: logsWithStats,
            pagination: {
                page,
                limit,
                total: count || 0,
                totalPages: Math.ceil((count || 0) / limit),
                hasPreviousPage: page > 1,
                hasNextPage: to + 1 < (count || 0)
            }
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al obtener el historial' })
    }
})

// GET /api/history/stats — todos los días con stats
router.get('/stats', async (req, res) => {
    const userId = req.user.id

    try {
        const { data: logs, error } = await supabase
            .from('daily_logs')
            .select('date, log_entries(done, is_temp, activity_id)')
            .eq('user_id', userId)
            .order('date', { ascending: true })

        if (error) throw error

        const activityMap = await fetchActivityMap(userId)
        const today = todayIn(req.timezone)

        const stats = logs.map(log => {
            const { total, completed } = countEntries(filterVisibleEntries(log.log_entries, activityMap, log.date, today))
            return { date: log.date, completed, total }
        })

        res.json(stats)

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al obtener las estadísticas' })
    }
})

// GET /api/history/streaks — racha por actividad (días programados seguidos cumplidos)
// `streak` cuenta solo hasta ayer: el cliente suma 1 si la actividad ya se marcó hoy,
// así el día en curso nunca rompe una racha que todavía se puede mantener.
router.get('/streaks', async (req, res) => {
    const userId = req.user.id

    try {
        const { data: logs, error } = await supabase
            .from('daily_logs')
            .select('date, log_entries(done, is_temp, activity_id)')
            .eq('user_id', userId)
            .order('date', { ascending: true })

        if (error) throw error

        const { data: activities, error: activitiesError } = await supabase
            .from('activities')
            .select('id, schedule, created_at')
            .eq('user_id', userId)
            .eq('is_active', true)

        if (activitiesError) throw activitiesError

        const today = todayIn(req.timezone)

        // Qué actividades se completaron cada día registrado
        const doneByDate = new Map()
        for (const log of logs || []) {
            const done = new Set()
            for (const entry of log.log_entries || []) {
                if (!entry.is_temp && entry.activity_id && entry.done) done.add(entry.activity_id)
            }
            doneByDate.set(log.date, done)
        }

        // Se recorre cada día programado desde que existe la actividad hasta ayer.
        // Un día programado sin completar (aunque no se abriera la app) corta la racha.
        const result = (activities || []).map(activity => {
            const schedule = activity.schedule || 'daily'
            const createdOn = activity.created_at
                ? new Date(activity.created_at).toLocaleDateString('en-CA', { timeZone: req.timezone })
                : (logs?.[0]?.date ?? today)
            let current = 0
            let best = 0

            for (let date = createdOn; date < today; date = nextDay(date)) {
                if (!matchesSchedule(schedule, date)) continue
                current = doneByDate.get(date)?.has(activity.id) ? current + 1 : 0
                if (current > best) best = current
            }

            return { activity_id: activity.id, streak: current, best }
        })

        res.json(result)

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al obtener las rachas' })
    }
})

// GET /api/history/:date — detalle de un día específico
router.get('/:date', async (req, res) => {
    const userId = req.user.id
    const { date } = req.params

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidDateString(date)) {
        return res.status(404).json({ error: 'No hay registro para esa fecha' })
    }

    try {
        const { data: log, error: logError } = await supabase
            .from('daily_logs')
            .select('*')
            .eq('user_id', userId)
            .eq('date', date)
            .single()

        if (logError || !log) {
            return res.status(404).json({ error: 'No hay registro para esa fecha' })
        }

        const { data: entries, error: entriesError } = await supabase
            .from('log_entries')
            .select('*')
            .eq('log_id', log.id)
            .order('done', { ascending: false })
            .order('title', { ascending: true })

        if (entriesError) throw entriesError

        const activityMap = await fetchActivityMap(userId)
        const visibleEntries = filterVisibleEntries(entries, activityMap, date, todayIn(req.timezone))

        res.json({ log, entries: visibleEntries })

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al obtener el detalle del día' })
    }
})

// POST /api/history/:date — registrar un día olvidado (no se abrió la app ese día).
// Crea el registro con las actividades que tocaban esa fecha, todas sin marcar,
// para poder corregirlas. Solo para los últimos días y desde que existe la cuenta.
router.post('/:date', async (req, res) => {
    const userId = req.user.id
    const { date } = req.params
    const today = todayIn(req.timezone)

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidDateString(date)) {
        return res.status(400).json({ error: 'Fecha inválida' })
    }
    if (date >= today || !isEditableDate(date, today)) {
        return res.status(403).json({ error: `Solo puedes registrar días de los últimos ${EDIT_WINDOW_DAYS} días` })
    }
    if (req.user.created_at && date < dateIn(req.user.created_at, req.timezone)) {
        return res.status(403).json({ error: 'Tu cuenta todavía no existía ese día' })
    }

    try {
        const { data: existing, error: existingError } = await supabase
            .from('daily_logs')
            .select('id')
            .eq('user_id', userId)
            .eq('date', date)
            .maybeSingle()

        if (existingError) throw existingError
        if (existing) {
            return res.status(409).json({ error: 'Ese día ya está registrado' })
        }

        const { data: log, error: createError } = await supabase
            .from('daily_logs')
            .insert({ user_id: userId, date })
            .select()
            .single()

        if (createError) throw createError

        // Rutinas activas que ya existían ese día y tocaban según su frecuencia
        const { data: activities, error: activitiesError } = await supabase
            .from('activities')
            .select('id, title, schedule, created_at')
            .eq('user_id', userId)
            .eq('is_active', true)

        if (activitiesError) throw activitiesError

        const matching = (activities || []).filter(a =>
            (!a.created_at || dateIn(a.created_at, req.timezone) <= date) &&
            matchesSchedule(a.schedule || 'daily', date)
        )

        let entries = []
        if (matching.length > 0) {
            const { data: inserted, error: entriesError } = await supabase
                .from('log_entries')
                .insert(matching.map(a => ({
                    log_id: log.id,
                    activity_id: a.id,
                    title: a.title,
                    done: false,
                    is_temp: false
                })))
                .select()

            if (entriesError) throw entriesError
            entries = inserted
        }

        res.status(201).json({ log, entries })

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al registrar el día' })
    }
})

module.exports = router