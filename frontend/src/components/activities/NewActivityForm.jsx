import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import FrequencySelector from '../FrequencySelector'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Alert from '../ui/Alert'
import { EASE_OUT } from '../../lib/motion'
import { INCOMPLETE_SCHEDULE_MESSAGE, DUPLICATE_TITLE_MESSAGE } from '../../lib/schedule'

// Formulario "Nueva actividad". onCreate devuelve true si se creó; si falla, los datos
// se quedan en el formulario para reintentar.
const NewActivityForm = ({ onCreate, onCancel, isTitleTaken }) => {
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [schedule, setSchedule] = useState('daily')
    const [adding, setAdding] = useState(false)
    const [showScheduleError, setShowScheduleError] = useState(false)
    const titleTaken = Boolean(isTitleTaken?.(title))
    const shouldReduceMotion = useReducedMotion()

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!title.trim()) return
        if (!schedule) {
            setShowScheduleError(true)
            return
        }
        setAdding(true)
        await onCreate({ title: title.trim(), description: description.trim(), schedule })
        setAdding(false)
    }

    return (
        <motion.form
            onSubmit={handleSubmit}
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-5)] mb-[var(--space-8)]"
        >
            <h2 className="text-[var(--color-text-secondary)] font-medium text-sm mb-[var(--space-4)]">Nueva actividad</h2>
            <div className="flex flex-col gap-[var(--space-3)]">
                <div>
                    <label htmlFor="new-activity-title" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Nombre <span aria-hidden="true">*</span></label>
                    <Input
                        type="text"
                        id="new-activity-title"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Nombre de la actividad"
                        autoFocus
                        maxLength={50}
                    />
                    {titleTaken && (
                        <p className="text-[var(--color-warning-text)] text-xs mt-[var(--space-2)]">{DUPLICATE_TITLE_MESSAGE}</p>
                    )}
                </div>
                <div>
                    <label htmlFor="new-activity-description" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Descripción</label>
                    <Input
                        type="text"
                        id="new-activity-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Descripción opcional"
                        maxLength={150}
                    />
                </div>
                <FrequencySelector value={schedule} onChange={setSchedule} />
                {showScheduleError && !schedule && (
                    <Alert variant="error">{INCOMPLETE_SCHEDULE_MESSAGE}</Alert>
                )}
                <div className="flex gap-[var(--space-2)] pt-[var(--space-1)]">
                    <Button variant="primary" size="md" type="submit" disabled={adding}>
                        {adding ? 'Guardando...' : 'Guardar'}
                    </Button>
                    <Button variant="ghost" size="md" type="button" onClick={onCancel}>
                        Cancelar
                    </Button>
                </div>
            </div>
        </motion.form>
    )
}

export default NewActivityForm
