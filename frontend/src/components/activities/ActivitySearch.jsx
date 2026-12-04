import { Search, X } from 'lucide-react'

// Buscador de la página Actividades
const ActivitySearch = ({ query, onChange }) => (
    <div className="relative mb-[var(--space-6)]">
        <Search aria-hidden="true" className="absolute left-[var(--space-4)] top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-disabled)] pointer-events-none" strokeWidth={1.5} />
        <input
            type="text"
            value={query}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Buscar actividad"
            aria-label="Buscar actividad"
            className="w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] pl-[var(--space-10)] pr-[var(--space-12)] py-[var(--space-2)] min-h-10 border border-[var(--color-border-input)] text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)]"
        />
        {query && (
            <button
                type="button"
                onClick={() => onChange('')}
                aria-label="Borrar búsqueda"
                className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] rounded-[var(--radius-md)] transition-colors-base"
            >
                <X className="w-4 h-4" strokeWidth={2} />
            </button>
        )}
    </div>
)

export default ActivitySearch
