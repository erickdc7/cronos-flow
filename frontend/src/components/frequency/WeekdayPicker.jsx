const WEEK_DAYS = [
    { value: 1, label: 'L', name: 'Lunes' },
    { value: 2, label: 'M', name: 'Martes' },
    { value: 3, label: 'X', name: 'Miércoles' },
    { value: 4, label: 'J', name: 'Jueves' },
    { value: 5, label: 'V', name: 'Viernes' },
    { value: 6, label: 'S', name: 'Sábado' },
    { value: 0, label: 'D', name: 'Domingo' },
]

// Días de la semana para la frecuencia "Días de la semana..."
const WeekdayPicker = ({ selectedDays, onToggle }) => (
    <div className="flex flex-col gap-[var(--space-2)]">
        <div className="flex gap-[var(--space-2)]">
            {WEEK_DAYS.map(day => (
                <button
                    key={day.value}
                    type="button"
                    aria-label={day.name}
                    aria-pressed={selectedDays.includes(day.value)}
                    onClick={() => onToggle(day.value)}
                    className={`
                        w-9 h-9 rounded-full text-xs font-semibold transition-colors-base flex items-center justify-center border
                        ${selectedDays.includes(day.value)
                            ? 'bg-[var(--color-accent)] text-[var(--color-zinc-950)] border-[var(--color-accent)]'
                            : 'bg-[var(--color-bg-input)] text-[var(--color-text-muted)] border-[var(--color-border)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-secondary)]'
                        }
                    `}
                >
                    {day.label}
                </button>
            ))}
        </div>
        {selectedDays.length === 0 && (
            <p className="text-[var(--color-text-disabled)] text-[11px]">
                Selecciona al menos un día
            </p>
        )}
    </div>
)

export default WeekdayPicker
