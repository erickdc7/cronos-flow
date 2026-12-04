import { ChevronDown } from 'lucide-react'

const Count = ({ value }) => (
    <span className="font-mono text-xs font-normal text-[var(--color-text-disabled)] tabular-nums ml-[var(--space-2)]">{value}</span>
)

// Sección de la lista de actividades (Rutinas, Con fecha, Inactivas).
// Con `collapsible`, el título es un botón que pliega la lista; `locked` lo deja abierto (al buscar).
const ActivityGroup = ({ id, title, count, description, collapsible = false, open = true, locked = false, onToggle, children }) => {
    if (!collapsible) {
        return (
            <section aria-labelledby={id}>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-[var(--space-3)] gap-y-[var(--space-1)] mb-[var(--space-3)]">
                    <h2 id={id} className="text-[var(--color-text-secondary)] text-sm font-semibold whitespace-nowrap flex-shrink-0">
                        {title}
                        <Count value={count} />
                    </h2>
                    <p className="text-[var(--color-text-disabled)] text-xs sm:text-right">{description}</p>
                </div>
                <div className="flex flex-col gap-[var(--space-3)]">
                    {children}
                </div>
            </section>
        )
    }

    return (
        <section aria-labelledby={id}>
            <h2 id={id} className="text-sm font-semibold">
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={open}
                    aria-controls={`${id}-list`}
                    disabled={locked}
                    className="no-press w-full min-h-11 flex items-center justify-between gap-[var(--space-3)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors-base disabled:cursor-default"
                >
                    <span>
                        {title}
                        <Count value={count} />
                    </span>
                    <span className="flex items-center gap-[var(--space-2)] text-xs font-normal text-[var(--color-text-disabled)]">
                        {!locked && (open ? 'Ocultar' : 'Mostrar')}
                        {!locked && (
                            <ChevronDown aria-hidden="true" className={`w-4 h-4 transition-transform-base ${open ? 'rotate-180' : ''}`} strokeWidth={2} />
                        )}
                    </span>
                </button>
            </h2>
            {open && (
                <div id={`${id}-list`} className="flex flex-col gap-[var(--space-3)] mt-[var(--space-1)]">
                    {children}
                </div>
            )}
        </section>
    )
}

export default ActivityGroup
