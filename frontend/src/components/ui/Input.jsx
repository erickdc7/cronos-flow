// Campo de texto con el estilo común de los formularios. className añade espaciado u otros extras.
const BASE = 'w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-4)] py-[var(--space-2)] min-h-10 border border-[var(--color-border-input)] focus:outline-none focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)] text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)]'

const Input = ({ className = '', ...props }) => (
    <input className={className ? `${BASE} ${className}` : BASE} {...props} />
)

export default Input
