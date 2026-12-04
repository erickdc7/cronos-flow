const express = require('express')
const router = express.Router()
const supabase = require('../lib/supabase')
const { todayIn, fetchActivityMap, filterVisibleEntries } = require('../lib/days')

// Palabra que hay que escribir para confirmar el borrado (vale también para invitados, sin email)
const DELETE_CONFIRMATION = 'ELIMINAR'

// GET /api/account/export — todos los datos del usuario en un solo JSON
router.get('/export', async (req, res) => {
    const userId = req.user.id

    try {
        const { data: activities, error: activitiesError } = await supabase
            .from('activities')
            .select('title, description, schedule, is_active, created_at')
            .eq('user_id', userId)
            .order('created_at', { ascending: true })

        if (activitiesError) throw activitiesError

        const { data: logs, error: logsError } = await supabase
            .from('daily_logs')
            .select('date, log_entries(title, done, note, is_temp, activity_id)')
            .eq('user_id', userId)
            .order('date', { ascending: true })

        if (logsError) throw logsError

        // Mismo criterio que el Historial: sin entradas de actividades borradas o que no tocaban
        const activityMap = await fetchActivityMap(userId)
        const today = todayIn(req.timezone)

        res.json({
            app: 'Cronos Flow',
            exported_at: new Date().toISOString(),
            account: {
                email: req.user.email || null,
                created_at: req.user.created_at,
            },
            activities: activities || [],
            days: (logs || []).map(log => ({
                date: log.date,
                entries: filterVisibleEntries(log.log_entries, activityMap, log.date, today)
                    .map(({ title, done, note, is_temp }) => ({ title, done, note, is_temp })),
            })),
        })

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al exportar tus datos' })
    }
})

// DELETE /api/account — borra la cuenta y todos sus datos. No se puede deshacer.
router.delete('/', async (req, res) => {
    const userId = req.user.id

    if (req.body?.confirm !== DELETE_CONFIRMATION) {
        return res.status(400).json({ error: `Escribe ${DELETE_CONFIRMATION} para confirmar` })
    }

    try {
        // Primero los datos (las entradas dependen de los días y de las actividades)
        const { data: logs, error: logsError } = await supabase
            .from('daily_logs')
            .select('id')
            .eq('user_id', userId)

        if (logsError) throw logsError

        const logIds = (logs || []).map(l => l.id)
        if (logIds.length > 0) {
            const { error } = await supabase.from('log_entries').delete().in('log_id', logIds)
            if (error) throw error
        }

        const { error: daysError } = await supabase.from('daily_logs').delete().eq('user_id', userId)
        if (daysError) throw daysError

        const { error: activitiesError } = await supabase.from('activities').delete().eq('user_id', userId)
        if (activitiesError) throw activitiesError

        // Por último el usuario de Supabase Auth
        const { error: userError } = await supabase.auth.admin.deleteUser(userId)
        if (userError) throw userError

        res.json({ message: 'Cuenta eliminada' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al eliminar la cuenta' })
    }
})

module.exports = router
