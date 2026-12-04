import { AlertCircle, CheckCircle2 } from 'lucide-react'

// Aviso dentro de un formulario. Los errores se anuncian al momento; los éxitos, con cortesía.
const VARIANTS = {
    error: {
        role: 'alert',
        icon: AlertCircle,
        className: 'text-[var(--color-error)] bg-[var(--color-error-bg)] border-[var(--color-error-border)]',
    },
    success: {
        role: 'status',
        icon: CheckCircle2,
        className: 'text-[var(--color-accent-text)] bg-[var(--color-success-bg)] border-[var(--color-success-border)]',
    },
}

const Alert = ({ variant = 'error', children }) => {
    const { role, icon: Icon, className } = VARIANTS[variant]
    return (
        <div role={role} className={`flex items-start gap-[var(--space-2)] text-sm border px-[var(--space-4)] py-[var(--space-3)] rounded-[var(--radius-lg)] ${className}`}>
            <Icon className="w-4 h-4 flex-shrink-0 h-5" strokeWidth={2} />
            <span>{children}</span>
        </div>
    )
}

export default Alert
