import { useState, useId } from 'react'
import FrequencySelector from '../FrequencySelector'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Alert from '../ui/Alert'
import { INCOMPLETE_SCHEDULE_MESSAGE, DUPLICATE_TITLE_MESSAGE } from '../../lib/schedule'

// Edición en línea de una actividad. Se monta al pulsar "Editar", así que arranca
// siempre con los valores actuales de la actividad.
const ActivityEditForm = ({ activity, onSave, onCancel, isTitleTaken }) => {
    const [title, setTitle] = useState(activity.title)
    const [description, setDescription] = useState(activity.description || '')
    const [schedule, setSchedule] = useState(activity.schedule || 'daily')
    const [showScheduleError, setShowScheduleError] = useState(false)
    const titleId = useId()
    const descriptionId = useId()
    const titleTaken = Boolean(isTitleTaken?.(title, activity.id))

    const handleSave = (e) => {
        e.preventDefault()
        if (!title.trim()) return
        if (!schedule) {
            setShowScheduleError(true)
            return
        }
        onSave({
            title: title.trim(),
            description: description.trim() || null,
            schedule,
        })
    }

    return (
        <form
            onSubmit={handleSave}
            className="flex flex-col gap-[var(--space-3)]"
        >
            <div>
                <label htmlFor={titleId} className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Nombre <span aria-hidden="true">*</span></label>
                <Input
                    type="text"
                    id={titleId}
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                    maxLength={50}
                />
                {titleTaken && (
                    <p className="text-[var(--color-warning-text)] text-xs mt-[var(--space-2)]">{DUPLICATE_TITLE_MESSAGE}</p>
                )}
            </div>
            <div>
                <label htmlFor={descriptionId} className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Descripción</label>
                <Input
                    type="text"
                    id={descriptionId}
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
            <div className="flex gap-[var(--space-2)]">
                <Button variant="primary" size="sm" type="submit">
                    Guardar
                </Button>
                <Button variant="ghost" size="sm" onClick={onCancel}>
                    Cancelar
                </Button>
            </div>
        </form>
    )
}

export default ActivityEditForm
