import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import FrequencySelector from '../FrequencySelector'
import Button from '../ui/Button'
import { useDialog } from '../../hooks/useDialog'
import { isSpecificDate } from '../../lib/schedule'
import { EASE_OUT } from '../../lib/motion'

// Diálogo para elegir una fecha nueva al reactivar una actividad de un solo día ya vencida
const RescheduleDialog = ({ activity, onConfirm, onClose }) => {
    const [date, setDate] = useState('')
    const dialogRef = useDialog(true, onClose)
    const shouldReduceMotion = useReducedMotion()
    const isValid = Boolean(date) && isSpecificDate(date)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[var(--space-4)]">
            <div
                className="absolute inset-0 bg-[var(--color-zinc-950-80)] backdrop-blur-sm"
                onClick={onClose}
            />
            <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="reschedule-title"
                tabIndex={-1}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="relative bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-6)] w-full max-w-sm shadow-2xl"
            >
                <h3 id="reschedule-title" className="text-[var(--color-text-primary)] font-semibold text-base mb-[var(--space-1)]">
                    Reprogramar actividad
                </h3>
                <p className="text-[var(--color-text-disabled)] text-xs mb-[var(--space-4)]">
                    La fecha de la actividad <span className="text-[var(--color-text-secondary)] font-medium">"{activity.title}"</span> ya pasó. Selecciona una nueva fecha para reactivarla.
                </p>

                <FrequencySelector
                    value={date || 'specific'}
                    onChange={(val) => {
                        if (isSpecificDate(val)) setDate(val)
                    }}
                    specificOnly
                />

                <div className="flex gap-[var(--space-2)] mt-[var(--space-5)]">
                    <Button variant="primary" size="md" onClick={() => isValid && onConfirm(date)} disabled={!isValid}>
                        Reprogramar
                    </Button>
                    <Button variant="ghost" size="md" onClick={onClose}>
                        Cancelar
                    </Button>
                </div>
            </motion.div>
        </div>
    )
}

export default RescheduleDialog
