import { CloudOff, RotateCw } from 'lucide-react'
import EmptyState from './EmptyState'

// Estado de carga fallida. Se distingue del estado vacío para que un error
// del servidor nunca se lea como "no tienes datos".
const ErrorState = ({
    title = 'No pudimos cargar esta página',
    description,
    onRetry,
    retrying = false,
}) => {
    return (
        <div role="alert">
            <EmptyState
                icon={CloudOff}
                title={title}
                description={description}
                action={onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        disabled={retrying}
                        className="flex items-center gap-[var(--space-2)] min-h-10 text-sm font-medium text-[var(--color-text-primary)] bg-[var(--color-bg-input)] border border-[var(--color-zinc-700)] hover:border-[var(--color-zinc-600)] hover:bg-[var(--color-zinc-800)] px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] transition-colors-base disabled:text-[var(--color-text-disabled-on-bg)]"
                    >
                        <RotateCw className={`w-4 h-4 ${retrying ? 'animate-spin-smooth' : ''}`} strokeWidth={2} />
                        {retrying ? 'Reintentando...' : 'Reintentar'}
                    </button>
                )}
            />
        </div>
    )
}

export default ErrorState
