import { useState, useRef, useEffect } from 'react'
import { DayPicker } from 'react-day-picker'
import { es } from 'react-day-picker/locale'
import 'react-day-picker/style.css'
import { CalendarDays } from 'lucide-react'
import { isSpecificDate } from '../../lib/schedule'
import { toISODate } from '../../lib/dates'

// Campo DD/MM/AAAA con calendario desplegable para la frecuencia "Día específico".
// El texto y el error los lleva el selector padre; aquí solo vive el calendario.
const SpecificDatePicker = ({ value, dateInput, dateError, onInputChange, onInputBlur, onCalendarSelect }) => {
    const [showCalendar, setShowCalendar] = useState(false)
    const rootRef = useRef(null)

    // Clic fuera: cerrar el calendario
    useEffect(() => {
        const handleClick = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setShowCalendar(false)
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    const handleSelect = (date) => {
        if (!date) return
        onCalendarSelect(toISODate(date))
        setShowCalendar(false)
    }

    const todayDate = new Date(toISODate() + 'T00:00:00')
    const selectedDate = isSpecificDate(value) ? new Date(value + 'T00:00:00') : undefined

    return (
        <div className="flex flex-col gap-[var(--space-2)]" ref={rootRef}>
            <div className="relative">
                <input
                    type="text"
                    value={dateInput}
                    onChange={onInputChange}
                    onBlur={onInputBlur}
                    placeholder="dd/mm/aaaa"
                    aria-label="Fecha (día/mes/año)"
                    aria-invalid={dateError}
                    inputMode="numeric"
                    maxLength={10}
                    className={`w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-4)] py-[var(--space-2)] min-h-10 border text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)] pr-[var(--space-10)]
                        ${dateError
                            ? 'border-[var(--color-red-500)] focus:border-[var(--color-red-500)] focus:ring-1 focus:ring-[var(--color-red-500-20)]'
                            : 'border-[var(--color-border-input)] focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)]'
                        }
                        focus:outline-none
                    `}
                />
                <button
                    type="button"
                    onClick={() => setShowCalendar(prev => !prev)}
                    aria-label={showCalendar ? 'Cerrar calendario' : 'Abrir calendario'}
                    aria-expanded={showCalendar}
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)] transition-colors-base rounded-[var(--radius-md)]"
                >
                    <CalendarDays className="w-4 h-4" strokeWidth={1.5} />
                </button>
            </div>

            {dateError && (
                <p role="alert" className="text-[var(--color-error)] text-[11px]">
                    Ingresa una fecha válida (DD/MM/AAAA) que no sea pasada
                </p>
            )}

            {showCalendar && (
                <div className="rdp-cronos-wrapper bg-[var(--color-zinc-900)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-3)] shadow-2xl w-fit">
                    <DayPicker
                        mode="single"
                        selected={selectedDate}
                        onSelect={handleSelect}
                        disabled={{ before: todayDate }}
                        showOutsideDays
                        locale={es}
                    />
                </div>
            )}
        </div>
    )
}

export default SpecificDatePicker
