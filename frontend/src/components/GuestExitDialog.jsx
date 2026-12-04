import { AlertTriangle, X } from 'lucide-react'
import { useDialog } from '../hooks/useDialog'

// Aviso antes de salir de una cuenta de invitado con datos
const GuestExitDialog = ({ isOpen, onCancel, onConfirm }) => {
    const dialogRef = useDialog(isOpen, onCancel)

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-zinc-950-80)] backdrop-blur-sm px-[var(--space-4)]">
            <div
                ref={dialogRef}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="guest-exit-title"
                aria-describedby="guest-exit-message"
                tabIndex={-1}
                className="bg-[var(--color-zinc-900)] border border-[var(--color-zinc-800)] rounded-[var(--radius-xl)] p-[var(--space-6)] max-w-sm w-full relative"
            >
                <button
                    onClick={onCancel}
                    aria-label="Cerrar"
                    className="absolute top-[var(--space-1)] right-[var(--space-1)] w-11 h-11 flex items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors-base"
                >
                    <X className="w-4 h-4" strokeWidth={2} />
                </button>

                <div className="w-12 h-12 rounded-[var(--radius-full)] bg-[var(--color-warning-bg)] border border-[var(--color-warning-border)] flex items-center justify-center mb-[var(--space-4)]">
                    <AlertTriangle aria-hidden="true" className="w-6 h-6 text-[var(--color-warning-text)]" strokeWidth={1.5} />
                </div>

                <h2 id="guest-exit-title" className="text-[var(--color-text-primary)] font-semibold text-base mb-[var(--space-2)]">
                    Perderás tus datos
                </h2>
                <p id="guest-exit-message" className="text-[var(--color-text-muted)] text-sm mb-[var(--space-5)] leading-relaxed">
                    Estás usando una cuenta de invitado. Si sales ahora, todas tus actividades y registros de prueba se perderán para siempre.
                </p>

                <div className="flex flex-col gap-[var(--space-2)]">
                    <button
                        onClick={onCancel}
                        className="w-full min-h-11 bg-[var(--color-accent)] text-[var(--color-zinc-950)] font-semibold py-[var(--space-2)] min-h-10 rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors-base text-sm"
                    >
                        Seguir en la app
                    </button>
                    <button
                        onClick={onConfirm}
                        className="w-full min-h-11 text-[var(--color-error)] font-medium py-[var(--space-2)] min-h-10 rounded-[var(--radius-lg)] border border-[var(--color-error-border)] hover:bg-[var(--color-error-bg)] transition-colors-base text-sm"
                    >
                        Salir y perder mis datos
                    </button>
                </div>
            </div>
        </div>
    )
}

export default GuestExitDialog
