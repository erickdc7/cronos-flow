import { CheckCircle2 } from 'lucide-react'
import Button from '../ui/Button'

// Se muestra cuando el email recién registrado se confirma en otra pestaña
const EmailConfirmedScreen = ({ onGoToLogin }) => (
    <div className="min-h-[100dvh] bg-[var(--color-bg)] flex items-center justify-center px-[var(--space-4)]">
        <div className="w-full max-w-sm text-center">
            <img src="/favicon.png" alt="" className="w-14 h-14 object-contain mb-[var(--space-4)] mx-auto" />
            <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight mb-[var(--space-2)]">Cronos Flow</h1>
            <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-6)] mt-[var(--space-6)]">
                <CheckCircle2 className="w-10 h-10 text-[var(--color-accent-text)] mx-auto mb-[var(--space-3)]" strokeWidth={1.5} />
                <h2 className="text-[var(--color-text-primary)] font-semibold text-base mb-[var(--space-2)]">¡Cuenta confirmada!</h2>
                <p className="text-[var(--color-text-disabled)] text-sm mb-[var(--space-4)]">Tu email fue verificado correctamente.</p>
                <Button variant="primary" size="block" onClick={onGoToLogin}>
                    Ir al login
                </Button>
            </div>
        </div>
    </div>
)

export default EmailConfirmedScreen
