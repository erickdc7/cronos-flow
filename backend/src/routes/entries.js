const express = require('express')
const router = express.Router()
const supabase = require('../lib/supabase')
const { requiredText, optionalText, uuid } = require('../lib/validate')
const { todayIn, isEditableDate, EDIT_WINDOW_DAYS } = require('../lib/days')

// Devuelve la entrada solo si pertenece a un registro del usuario.
// El cliente de Supabase del backend usa la clave secreta (sin RLS), así que cada
// ruta debe comprobar la propiedad por su cuenta.
const findOwnedEntry = async (entryId, userId) => {
    const { data, error } = await supabase
        .from('log_entries')
        .select('*, daily_logs!inner(user_id, date)')
        .eq('id', entryId)
        .eq('daily_logs.user_id', userId)
        .maybeSingle()

    if (error) throw error
    if (!data) return null

    const { daily_logs: owner, ...entry } = data
    return { ...entry, log_date: owner.date }
}

// Rechaza ids mal formados antes de consultar la base de datos
router.param('id', (req, res, next, id) => {
    if (uuid(id)) return res.status(404).json({ error: 'Entrada no encontrada' })
    next()
})

// PATCH /api/entries/:id/toggle — marcar o desmarcar una actividad
router.patch('/:id/toggle', async (req, res) => {
    const { id } = req.params

    try {
        // 1. Traer el estado actual (solo si es del usuario)
        const entry = await findOwnedEntry(id, req.user.id)
        if (!entry) {
            return res.status(404).json({ error: 'Entrada no encontrada' })
        }

        // Solo se puede marcar hoy o corregir los últimos días; el pasado lejano queda fijo
        if (!isEditableDate(entry.log_date, todayIn(req.timezone))) {
            return res.status(403).json({ error: `Solo puedes corregir los últimos ${EDIT_WINDOW_DAYS} días` })
        }

        // 2. Invertir el estado
        const { data: updated, error: updateError } = await supabase
            .from('log_entries')
            .update({ done: !entry.done })
            .eq('id', id)
            .select()
            .single()

        if (updateError) throw updateError

        res.json(updated)

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al actualizar la actividad' })
    }
})

// PATCH /api/entries/:id/note — guardar una anotación
router.patch('/:id/note', async (req, res) => {
    const { id } = req.params
    const { note } = req.body

    if (note === undefined) {
        return res.status(400).json({ error: 'El campo note es requerido' })
    }
    const invalid = optionalText(note, 'note')
    if (invalid) return res.status(400).json({ error: invalid })

    try {
        const entry = await findOwnedEntry(id, req.user.id)
        if (!entry) {
            return res.status(404).json({ error: 'Entrada no encontrada' })
        }

        const { data: updated, error } = await supabase
            .from('log_entries')
            .update({ note })
            .eq('id', id)
            .select()
            .single()

        if (error) throw error

        res.json(updated)

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al guardar la nota' })
    }
})

// POST /api/entries — agregar actividad temporal (solo para hoy)
router.post('/', async (req, res) => {
    const { log_id, title } = req.body

    if (!log_id || !title) {
        return res.status(400).json({ error: 'log_id y title son requeridos' })
    }
    const invalid = uuid(log_id) || requiredText(title, 'title')
    if (invalid) return res.status(400).json({ error: invalid })

    try {
        // El registro del día tiene que ser del usuario
        const { data: log, error: logError } = await supabase
            .from('daily_logs')
            .select('id')
            .eq('id', log_id)
            .eq('user_id', req.user.id)
            .maybeSingle()

        if (logError) throw logError
        if (!log) {
            return res.status(404).json({ error: 'Registro del día no encontrado' })
        }

        const { data: entry, error } = await supabase
            .from('log_entries')
            .insert({
                log_id,
                title: title.trim(),
                done: false,
                is_temp: true
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json(entry)

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al crear la actividad temporal' })
    }
})

// DELETE /api/entries/:id — eliminar actividad temporal
router.delete('/:id', async (req, res) => {
    const { id } = req.params

    try {
        // Verificar que existe, es temporal y es del usuario
        const entry = await findOwnedEntry(id, req.user.id)

        if (!entry || !entry.is_temp) {
            return res.status(404).json({ error: 'Actividad no encontrada o no es temporal' })
        }

        const { error } = await supabase
            .from('log_entries')
            .delete()
            .eq('id', id)

        if (error) throw error

        res.json({ message: 'Actividad eliminada' })

    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Error al eliminar la actividad' })
    }
})

module.exports = router
