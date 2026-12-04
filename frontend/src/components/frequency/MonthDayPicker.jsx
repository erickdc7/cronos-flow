const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

// Días 1 a 31 para la frecuencia "Día del mes..."
const MonthDayPicker = ({ selectedDay, onSelect }) => (
    <div className="flex flex-col gap-[var(--space-2)]">
        <div className="grid grid-cols-7 gap-[var(--space-2)] w-fit">
            {MONTH_DAYS.map(dayNumber => (
                <button
                    key={dayNumber}
                    type="button"
                    aria-label={`Día ${dayNumber}`}
                    aria-pressed={selectedDay === dayNumber}
                    onClick={() => onSelect(dayNumber)}
                    className={`
                        w-9 h-9 rounded-[var(--radius-md)] text-xs font-medium transition-colors-base flex items-center justify-center border
                        ${selectedDay === dayNumber
                            ? 'bg-[var(--color-accent)] text-[var(--color-zinc-950)] border-[var(--color-accent)]'
                            : 'bg-[var(--color-bg-input)] text-[var(--color-text-muted)] border-[var(--color-border)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-secondary)]'
                        }
                    `}
                >
                    {dayNumber}
                </button>
            ))}
        </div>
        {selectedDay === null && (
            <p className="text-[var(--color-text-disabled)] text-[11px]">
                Selecciona un día del mes
            </p>
        )}
        {selectedDay >= 29 && (
            <p className="text-[var(--color-warning-text)] text-[11px]">
                En los meses que no tengan día {selectedDay}, esta actividad no aparecerá.
            </p>
        )}
    </div>
)

export default MonthDayPicker
