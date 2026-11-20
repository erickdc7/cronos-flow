const express = require('express')
const router = express.Router()
const supabase = require('../lib/supabase')
const { matchesSchedule } = require('../lib/schedule')

// GET /api/history — traer lista de todos los días registrados (paginado)
router.get('/', async (req, res) => {
    const userId = req.user.id
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 7, 1), 31)
    const from = (page - 1) * limit
    const to = from + limit - 1

    try {
        const { data: logs, error, count } = await supabase
            .from('daily_logs')
            .select('*', { count: 'exact' })
            .eq('user_id', userId)
            .order('date', { ascending: false })
            .range(from, to)

        if (error) throw error

        const { data: activities } = await supabase
            .from('activities')
            .select('id, schedule, is_active')
            .eq('user_id', userId)

        const activityScheduleMap = new Map(
            (activities || []).map(a => [a.id, a])
        )

        const today = new Date().toLocaleDateString('en-CA', { timeZone: req.timezone })

        const logsWithStats = await Promise.all(
            logs.map(async (log) => {
                const { data: entries } = await supabase
                    .from('log_entries')
                    .select('done, is_temp, activity_id')
                    .eq('log_id', log.id)

                const isPast = log.date < today

                const visibleEntries = (entries || []).filter(entry => {
                    if (entry.is_temp) return true
                    if (!entry.activity_id) return false
                    const activity = activityScheduleMap.get(entry.activity_id)
                    if (!activity) return false
                    if (!isPast && !activity.is_active) return false
                    return matchesSchedule(activity.schedule || 'daily', log.date)
                })

                const total = visibleEntries.length
                const completed = visibleEntries.filter(e => e.done).length

                return { ...log, total, completed }
            })
        )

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

        const { data: activities } = await supabase
            .from('activities')
            .select('id, schedule, is_active')
            .eq('user_id', userId)

        const activityScheduleMap = new Map(
            (activities || []).map(a => [a.id, a])
        )

        const today = new Date().toLocaleDateString('en-CA', { timeZone: req.timezone })

        const stats = logs.map(log => {
            const entries = log.log_entries || []
            const isPast = log.date < today

            const visibleEntries = entries.filter(entry => {
                if (entry.is_temp) return true
                if (!entry.activity_id) return false
                const activity = activityScheduleMap.get(entry.activity_id)
                if (!activity) return false
                if (!isPast && !activity.is_active) return false
                return matchesSchedule(activity.schedule || 'daily', log.date)
            })

            const total = visibleEntries.length
            const completed = visibleEntries.filter(e => e.done).length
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
            .select('id, schedule')
            .eq('user_id', userId)
            .eq('is_active', true)

        if (activitiesError) throw activitiesError

        const today = new Date().toLocaleDateString('en-CA', { timeZone: req.timezone })
        const scheduleById = new Map((activities || []).map(a => [a.id, a.schedule || 'daily']))
        const streaks = new Map((activities || []).map(a => [a.id, { current: 0, best: 0 }]))

        for (const log of logs || []) {
            if (log.date >= today) continue

            for (const entry of log.log_entries || []) {
                if (entry.is_temp || !entry.activity_id) continue
                const streak = streaks.get(entry.activity_id)
                if (!streak) continue
                if (!matchesSchedule(scheduleById.get(entry.activity_id), log.date)) continue

                streak.current = entry.done ? streak.current + 1 : 0
                if (streak.current > streak.best) streak.best = streak.current
            }
        }

        res.json(
            [...streaks.entries()].map(([activity_id, { current, best }]) => ({
                activity_id,
                streak: current,
                best
            }))
        )

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al obtener las rachas' })
    }
})

// GET /api/history/:date — detalle de un día específico
router.get('/:date', async (req, res) => {
    const userId = req.user.id
    const { date } = req.params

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

        const { data: activities } = await supabase
            .from('activities')
            .select('id, schedule, is_active')
            .eq('user_id', userId)

        const activityScheduleMap = new Map(
            (activities || []).map(a => [a.id, a])
        )

        const today = new Date().toLocaleDateString('en-CA', { timeZone: req.timezone })
        const isPast = date < today

        const visibleEntries = (entries || []).filter(entry => {
            if (entry.is_temp) return true
            if (!entry.activity_id) return false
            const activity = activityScheduleMap.get(entry.activity_id)
            if (!activity) return false
            if (!isPast && !activity.is_active) return false
            return matchesSchedule(activity.schedule || 'daily', date)
        })

        res.json({ log, entries: visibleEntries })

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al obtener el detalle del día' })
    }
})

module.exports = router