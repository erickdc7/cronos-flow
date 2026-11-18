import { useState, useRef, useEffect, useId } from 'react'
import { DayPicker } from 'react-day-picker'
import { es } from 'react-day-picker/locale'
import 'react-day-picker/style.css'
import { CalendarDays, ChevronDown, Check } from 'lucide-react'

const SCHEDULE_OPTIONS = [
    { value: 'daily', label: 'Diaria' },
    { value: 'weekdays', label: 'Lun - Vie' },
    { value: 'mon-wed-fri', label: 'Lun - Mié - Vie' },
    { value: 'tue-thu', label: 'Mar - Jue' },
    { value: 'weekends', label: 'Sáb - Dom' },
    { value: 'custom-days', label: 'Días de la semana...' },
    { value: 'monthly-day', label: 'Día del mes...' },
    { value: 'specific', label: 'Día específico' },
]

const WEEK_DAYS = [
    { value: 1, label: 'L', name: 'Lunes' },
    { value: 2, label: 'M', name: 'Martes' },
    { value: 3, label: 'X', name: 'Miércoles' },
    { value: 4, label: 'J', name: 'Jueves' },
    { value: 5, label: 'V', name: 'Viernes' },
    { value: 6, label: 'S', name: 'Sábado' },
    { value: 0, label: 'D', name: 'Domingo' },
]

// Check if a schedule value is a specific date
export const isSpecificDate = (schedule) => /^\d{4}-\d{2}-\d{2}$/.test(schedule)

// Check if a schedule value is a custom days-of-week pattern
export const isCustomDays = (schedule) => typeof schedule === 'string' && schedule.startsWith('custom:')

// Check if a schedule value is a monthly day pattern
export const isMonthlyDay = (schedule) => typeof schedule === 'string' && schedule.startsWith('monthly:')

// Format date as DD/MM/YYYY for display
const formatDateDisplay = (dateStr) => {
    if (!dateStr) return ''
    const [y, m, d] = dateStr.split('-')
    return `${d}/${m}/${y}`
}

// Parse DD/MM/YYYY to YYYY-MM-DD
const parseDateInput = (input) => {
    const match = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    if (!match) return null
    const [, d, m, y] = match
    const date = new Date(`${y}-${m}-${d}T00:00:00`)
    if (isNaN(date.getTime())) return null
    if (date.getDate() !== parseInt(d) || date.getMonth() + 1 !== parseInt(m)) return null
    return `${y}-${m}-${d}`
}

// Get today as YYYY-MM-DD
const getTodayStr = () => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// Get today formatted as DD/MM/YYYY for placeholder
const getTodayPlaceholder = () => formatDateDisplay(getTodayStr())

// Get the schedule label for display
export const getScheduleLabel = (schedule) => {
    if (!schedule || schedule === 'daily') return 'Diaria'
    if (isMonthlyDay(schedule)) return `Cada día ${schedule.replace('monthly:', '')}`
    if (isCustomDays(schedule)) {
        const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
        const days = schedule.replace('custom:', '').split(',').map(Number)
        return days.map(d => dayNames[d]).join(', ')
    }
    const option = SCHEDULE_OPTIONS.find(o => o.value === schedule)
    if (option) return option.label
    if (isSpecificDate(schedule)) return formatDateDisplay(schedule)
    return schedule
}

const getModeFromValue = (val, specificOnly) => {
    if (specificOnly) return 'specific'
    if (isSpecificDate(val)) return 'specific'
    if (isCustomDays(val)) return 'custom-days'
    if (isMonthlyDay(val)) return 'monthly-day'
    return val || 'daily'
}

const getDaysFromValue = (val) => {
    if (isCustomDays(val)) {
        return val.replace('custom:', '').split(',').map(Number)
    }
    return []
}

const FrequencySelector = ({ value = 'daily', onChange, specificOnly = false }) => {
    const [mode, setMode] = useState(getModeFromValue(value, specificOnly))
    const dateValue = isSpecificDate(value) ? value : ''

    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [showCalendar, setShowCalendar] = useState(false)
    const [dateInput, setDateInput] = useState(dateValue ? formatDateDisplay(dateValue) : '')
    const [dateError, setDateError] = useState(false)
    const [selectedDays, setSelectedDays] = useState(getDaysFromValue(value))
    const [selectedMonthDay, setSelectedMonthDay] = useState(
        isMonthlyDay(value) ? Number(value.replace('monthly:', '')) : null
    )

    const dropdownRef = useRef(null)
    const triggerRef = useRef(null)
    const calendarRef = useRef(null)
    const labelId = useId()
    const listboxId = useId()

    // Al abrir el menú, el foco va a la opción activa para poder moverse con flechas
    useEffect(() => {
        if (!dropdownOpen) return
        const options = dropdownRef.current?.querySelectorAll('[role="option"]')
        const selected = dropdownRef.current?.querySelector('[role="option"][aria-selected="true"]')
        ;(selected || options?.[0])?.focus()
    }, [dropdownOpen])

    const closeDropdown = () => {
        setDropdownOpen(false)
        triggerRef.current?.focus()
    }

    const handleDropdownKeyDown = (e) => {
        if (!dropdownOpen) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                setDropdownOpen(true)
            }
            return
        }

        const options = [...dropdownRef.current.querySelectorAll('[role="option"]')]
        const index = options.indexOf(document.activeElement)

        if (e.key === 'Escape') {
            // Solo cierra el menú, no el diálogo que lo contenga
            e.preventDefault()
            e.stopPropagation()
            e.nativeEvent.stopImmediatePropagation()
            closeDropdown()
        } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            options[(index + 1) % options.length]?.focus()
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            options[(index - 1 + options.length) % options.length]?.focus()
        } else if (e.key === 'Home') {
            e.preventDefault()
            options[0]?.focus()
        } else if (e.key === 'End') {
            e.preventDefault()
            options[options.length - 1]?.focus()
        } else if (e.key === 'Tab') {
            setDropdownOpen(false)
        }
    }

    // Sync mode when value changes externally
    useEffect(() => {
        setMode(getModeFromValue(value, specificOnly))
        if (isSpecificDate(value)) {
            setDateInput(formatDateDisplay(value))
        }
        if (isCustomDays(value)) {
            setSelectedDays(getDaysFromValue(value))
        }

        if (isMonthlyDay(value)) {
            setSelectedMonthDay(Number(value.replace('monthly:', '')))
        }
    }, [value, specificOnly])

    // Close dropdown on outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false)
            }
            if (calendarRef.current && !calendarRef.current.contains(e.target)) {
                setShowCalendar(false)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    const handleOptionSelect = (optionValue) => {
        closeDropdown()
        if (optionValue === 'specific') {
            setMode('specific')
            setDateInput('')
            setDateError(false)
            // Don't call onChange yet — wait for valid date
        } else if (optionValue === 'monthly-day') {
            setMode('monthly-day')
            if (isMonthlyDay(value)) {
                onChange(value)
            } else {
                setSelectedMonthDay(null)
            }
            // Don't call onChange until a day is picked
        } else if (optionValue === 'custom-days') {
            setMode('custom-days')
            if (!isCustomDays(value)) {
                setSelectedDays([])
            } else if (selectedDays.length > 0) {
                const sorted = [...selectedDays].sort((a, b) => a - b)
                onChange(`custom:${sorted.join(',')}`)
            }
            // Don't call onChange yet if no days selected — wait for at least one
        } else {
            setMode(optionValue)
            onChange(optionValue)
        }
    }

    const handleMonthDaySelect = (dayNumber) => {
        setSelectedMonthDay(dayNumber)
        onChange(`monthly:${dayNumber}`)
    }

    const handleDayToggle = (dayValue) => {
        const newDays = selectedDays.includes(dayValue)
            ? selectedDays.filter(d => d !== dayValue)
            : [...selectedDays, dayValue]

        setSelectedDays(newDays)

        if (newDays.length > 0) {
            const sorted = [...newDays].sort((a, b) => a - b)
            onChange(`custom:${sorted.join(',')}`)
        }
    }

    const handleDateInputChange = (e) => {
        const raw = e.target.value
        setDateInput(raw)
        setDateError(false)

        const parsed = parseDateInput(raw)
        if (parsed) {
            if (parsed >= getTodayStr()) {
                onChange(parsed)
                setDateError(false)
            } else {
                setDateError(true)
            }
        }
    }

    const handleDateInputBlur = () => {
        if (dateInput && !parseDateInput(dateInput)) {
            setDateError(true)
        } else if (dateInput) {
            const parsed = parseDateInput(dateInput)
            if (parsed && parsed < getTodayStr()) {
                setDateError(true)
            }
        }
    }

    const handleCalendarSelect = (date) => {
        if (!date) return
        const y = date.getFullYear()
        const m = String(date.getMonth() + 1).padStart(2, '0')
        const d = String(date.getDate()).padStart(2, '0')
        const dateStr = `${y}-${m}-${d}`
        setDateInput(formatDateDisplay(dateStr))
        setDateError(false)
        onChange(dateStr)
        setShowCalendar(false)
    }

    const todayDate = new Date(getTodayStr() + 'T00:00:00')
    const selectedCalendarDate = isSpecificDate(value) ? new Date(value + 'T00:00:00') : undefined

    // Current displayed label
    const currentLabel = mode === 'specific'
        ? 'Día específico'
        : mode === 'monthly-day'
            ? (selectedMonthDay ? `Cada día ${selectedMonthDay}` : 'Día del mes...')
            : mode === 'custom-days'
                ? (selectedDays.length > 0
                    ? getScheduleLabel(`custom:${[...selectedDays].sort((a, b) => a - b).join(',')}`)
                    : 'Días de la semana...')
                : (SCHEDULE_OPTIONS.find(o => o.value === mode)?.label || 'Diaria')

    return (
        <div className="flex flex-col gap-[var(--space-2)]">
            {!specificOnly && (
                <label id={labelId} className="text-[var(--color-text-muted)] text-xs font-medium">
                    Frecuencia
                </label>
            )}

            {/* Custom Dropdown — hidden in specificOnly mode */}
            {!specificOnly && (
                <div className="relative" ref={dropdownRef} onKeyDown={handleDropdownKeyDown}>
                    <button
                        ref={triggerRef}
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded={dropdownOpen}
                        aria-controls={dropdownOpen ? listboxId : undefined}
                        aria-labelledby={labelId}
                        onClick={() => setDropdownOpen(prev => !prev)}
                        className={`
                            no-press w-full flex items-center justify-between bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-3-5)] py-[var(--space-2-5)] border text-sm transition-colors-base text-left
                            ${dropdownOpen
                                ? 'border-[var(--color-border-focus)] ring-1 ring-[var(--color-accent-ring)]'
                                : 'border-[var(--color-border)] hover:border-[var(--color-border-focus)]'
                            }
                        `}
                    >
                        <span>{currentLabel}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-[var(--color-text-disabled)] transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} strokeWidth={2} />
                    </button>

                    {/* Dropdown menu */}
                    {dropdownOpen && (
                        <div
                            id={listboxId}
                            role="listbox"
                            aria-labelledby={labelId}
                            className="absolute z-50 mt-[var(--space-1)] w-full bg-[var(--color-zinc-900)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl overflow-hidden"
                        >
                            {SCHEDULE_OPTIONS.map((opt) => {
                                const isActive = mode === opt.value
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        role="option"
                                        aria-selected={isActive}
                                        onClick={() => handleOptionSelect(opt.value)}
                                        className={`
                                            no-press max-sm:min-h-11 w-full flex items-center justify-between px-[var(--space-3-5)] py-[var(--space-2-5)] text-sm transition-colors duration-150 text-left
                                            ${isActive
                                                ? 'bg-[var(--color-accent-bg)] text-[var(--color-accent-text)]'
                                                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface)] hover:text-[var(--color-text-primary)]'
                                            }
                                        `}
                                    >
                                        <span>{opt.label}</span>
                                        {isActive && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                                    </button>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Days of week selector (only when 'custom-days' mode) */}
            {mode === 'custom-days' && (
                <div className="flex flex-col gap-[var(--space-2)]">
                    <div className="flex gap-[var(--space-1-5)]">
                        {WEEK_DAYS.map(day => (
                            <button
                                key={day.value}
                                type="button"
                                aria-label={day.name}
                                aria-pressed={selectedDays.includes(day.value)}
                                onClick={() => handleDayToggle(day.value)}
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
            )}

            {/* Monthly day selector (only when 'monthly-day' mode) */}
            {mode === 'monthly-day' && (
                <div className="flex flex-col gap-[var(--space-2)]">
                    <div className="grid grid-cols-7 gap-[var(--space-1-5)] w-fit">
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(dayNumber => (
                            <button
                                key={dayNumber}
                                type="button"
                                aria-label={`Día ${dayNumber}`}
                                aria-pressed={selectedMonthDay === dayNumber}
                                onClick={() => handleMonthDaySelect(dayNumber)}
                                className={`
                                    w-9 h-9 rounded-[var(--radius-md)] text-xs font-medium transition-colors-base flex items-center justify-center border
                                    ${selectedMonthDay === dayNumber
                                        ? 'bg-[var(--color-accent)] text-[var(--color-zinc-950)] border-[var(--color-accent)]'
                                        : 'bg-[var(--color-bg-input)] text-[var(--color-text-muted)] border-[var(--color-border)] hover:border-[var(--color-border-hover)] hover:text-[var(--color-text-secondary)]'
                                    }
                                `}
                            >
                                {dayNumber}
                            </button>
                        ))}
                    </div>
                    {selectedMonthDay === null && (
                        <p className="text-[var(--color-text-disabled)] text-[11px]">
                            Selecciona un día del mes
                        </p>
                    )}
                    {selectedMonthDay >= 29 && (
                        <p className="text-[var(--color-warning-text)] text-[11px]">
                            En los meses que no tengan día {selectedMonthDay}, esta actividad no aparecerá.
                        </p>
                    )}
                </div>
            )}

            {/* Date picker (only when 'specific' mode) */}
            {mode === 'specific' && (
                <div className="flex flex-col gap-[var(--space-2)]" ref={calendarRef}>
                    <div className="relative">
                        <input
                            type="text"
                            value={dateInput}
                            onChange={handleDateInputChange}
                            onBlur={handleDateInputBlur}
                            placeholder={getTodayPlaceholder()}
                            aria-label="Fecha (día/mes/año)"
                            aria-invalid={dateError}
                            inputMode="numeric"
                            maxLength={10}
                            className={`w-full bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-3-5)] py-[var(--space-2-5)] border text-sm transition-colors-base placeholder:text-[var(--color-text-placeholder)] pr-10
                                ${dateError
                                    ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                                    : 'border-[var(--color-border)] focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-accent-ring)]'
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
                        <p role="alert" className="text-red-400 text-[11px]">
                            Ingresa una fecha válida (DD/MM/AAAA) que no sea pasada
                        </p>
                    )}

                    {showCalendar && (
                        <div className="rdp-cronos-wrapper bg-[var(--color-zinc-900)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-3)] shadow-2xl w-fit">
                            <DayPicker
                                mode="single"
                                selected={selectedCalendarDate}
                                onSelect={handleCalendarSelect}
                                disabled={{ before: todayDate }}
                                showOutsideDays
                                locale={es}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default FrequencySelector