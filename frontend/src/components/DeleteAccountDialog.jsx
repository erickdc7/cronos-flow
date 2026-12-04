import { useState, useId } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { AlertTriangle } from 'lucide-react'
import { useDialog } from '../hooks/useDialog'
import { EASE_OUT } from '../lib/motion'
import Input from './ui/Input'
import Alert from './ui/Alert'

// Palabra que el usuario escribe para confirmar (la misma que pide el backend)
export const DELETE_CONFIRMATION = 'ELIMINAR'

// Confirmación fuerte para borrar la cuenta: hay que escribir ELIMINAR.
// Se monta solo cuando está abierto, así que siempre empieza vacío.
const DeleteAccountDialog = ({ onConfirm, onClose, deleting, error }) => {
    const [typed, setTyped] = useState('')
    const dialogRef = useDialog(true, deleting ? () => {} : onClose)
    const shouldReduceMotion = useReducedMotion()
    const titleId = useId()
    const inputId = useId()
    const matches = typed.trim().toUpperCase() === DELETE_CONFIRMATION

    const handleSubmit = (e) => {
        e.preventDefault()
        if (matches && !deleting) onConfirm()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-[var(--space-4)]">
            <div className="absolute inset-0 bg-[var(--color-zinc-950-80)] backdrop-blur-sm" onClick={deleting ? undefined : onClose} />
            <motion.div
                ref={dialogRef}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="relative w-full max-w-sm bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-6)] shadow-2xl"
            >
                <div className="w-12 h-12 rounded-[var(--radius-full)] bg-[var(--color-red-500-10)] border border-[var(--color-red-500-20)] flex items-center justify-center mx-auto mb-[var(--space-4)]">
                    <AlertTriangle className="w-6 h-6 text-[var(--color-error)]" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h2 id={titleId} className="text-[var(--color-text-primary)] font-semibold text-base text-center mb-[var(--space-2)]">
                    ¿Eliminar tu cuenta?
                </h2>
                <p className="text-[var(--color-text-muted)] text-sm text-center mb-[var(--space-5)]">
                    Se borran tu cuenta, tus actividades y todo tu historial. No se puede deshacer.
                    Si quieres conservar algo, descarga tus datos antes.
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-3)]">
                    <label htmlFor={inputId} className="text-[var(--color-text-muted)] text-xs font-medium">
                        Escribe <span className="font-mono text-[var(--color-text-secondary)]">{DELETE_CONFIRMATION}</span> para confirmar
                    </label>
                    <Input
                        id={inputId}
                        type="text"
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        autoFocus
                        disabled={deleting}
                    />

                    {error && <Alert variant="error">{error}</Alert>}

                    <div className="flex gap-[var(--space-3)] mt-[var(--space-2)]">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={deleting}
                            className="flex-1 max-sm:min-h-11 text-sm text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:border-[var(--color-border-hover)] rounded-[var(--radius-lg)] py-[var(--space-2)] min-h-10 transition-colors-base"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={!matches || deleting}
                            className="flex-1 max-sm:min-h-11 text-sm font-medium text-[var(--color-zinc-950)] bg-[var(--color-red-500)] hover:bg-[var(--color-error-hover)] disabled:opacity-40 disabled:cursor-not-allowed rounded-[var(--radius-lg)] py-[var(--space-2)] min-h-10 transition-colors-base"
                        >
                            {deleting ? 'Eliminando...' : 'Eliminar cuenta'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    )
}

export default DeleteAccountDialog
