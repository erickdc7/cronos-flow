import { useState, useId } from 'react'
import {
    SCHEDULE_OPTIONS,
    isSpecificDate,
    isCustomDays,
    isMonthlyDay,
    formatDateDisplay,
    getScheduleLabel,
} from '../lib/schedule'
import { toISODate } from '../lib/dates'
import ScheduleDropdown from './frequency/ScheduleDropdown'
import WeekdayPicker from './frequency/WeekdayPicker'
import MonthDayPicker from './frequency/MonthDayPicker'
import SpecificDatePicker from './frequency/SpecificDatePicker'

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

const sortDays = (days) => [...days].sort((a, b) => a - b)

// Selector de frecuencia: el menú elige el tipo y, según el tipo, aparece el control
// de días de la semana, día del mes o fecha concreta. Mientras la elección está
// incompleta (sin días, sin día del mes o sin fecha válida) avisa al padre con null,
// para que el formulario no guarde una frecuencia que el usuario no eligió.
const FrequencySelector = ({ value = 'daily', onChange, specificOnly = false }) => {
    const [mode, setMode] = useState(() => getModeFromValue(value, specificOnly))
    const dateValue = isSpecificDate(value) ? value : ''

    const [dateInput, setDateInput] = useState(dateValue ? formatDateDisplay(dateValue) : '')
    const [dateError, setDateError] = useState(false)
    const [selectedDays, setSelectedDays] = useState(() => getDaysFromValue(value))
    const [selectedMonthDay, setSelectedMonthDay] = useState(
        isMonthlyDay(value) ? Number(value.replace('monthly:', '')) : null
    )
    const labelId = useId()

    // Cuando el valor cambia desde fuera, el estado interno se alinea en el mismo render
    // (patrón de React para ajustar estado a partir de props, sin un efecto extra)
    const [syncedValue, setSyncedValue] = useState(value)
    const [syncedSpecificOnly, setSyncedSpecificOnly] = useState(specificOnly)
    if (value !== syncedValue || specificOnly !== syncedSpecificOnly) {
        setSyncedValue(value)
        setSyncedSpecificOnly(specificOnly)
        // null = elección incompleta hecha aquí mismo: se mantiene el modo actual
        if (value != null) {
            setMode(getModeFromValue(value, specificOnly))
            if (isSpecificDate(value)) setDateInput(formatDateDisplay(value))
            if (isCustomDays(value)) setSelectedDays(getDaysFromValue(value))
            if (isMonthlyDay(value)) setSelectedMonthDay(Number(value.replace('monthly:', '')))
        }
    }

    const handleOptionSelect = (optionValue) => {
        if (optionValue === 'specific') {
            setMode('specific')
            setDateInput('')
            setDateError(false)
            onChange(null)
        } else if (optionValue === 'monthly-day') {
            setMode('monthly-day')
            if (isMonthlyDay(value)) {
                onChange(value)
            } else {
                setSelectedMonthDay(null)
                onChange(null)
            }
        } else if (optionValue === 'custom-days') {
            setMode('custom-days')
            if (!isCustomDays(value)) {
                setSelectedDays([])
                onChange(null)
            } else if (selectedDays.length > 0) {
                onChange(`custom:${sortDays(selectedDays).join(',')}`)
            }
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

        onChange(newDays.length > 0 ? `custom:${sortDays(newDays).join(',')}` : null)
    }

    const handleDateInputChange = (e) => {
        const raw = e.target.value
        setDateInput(raw)
        setDateError(false)

        const parsed = parseDateInput(raw)
        if (parsed && parsed >= toISODate()) {
            onChange(parsed)
        } else {
            if (parsed) setDateError(true)
            onChange(null)
        }
    }

    const handleDateInputBlur = () => {
        if (dateInput && !parseDateInput(dateInput)) {
            setDateError(true)
        } else if (dateInput) {
            const parsed = parseDateInput(dateInput)
            if (parsed && parsed < toISODate()) {
                setDateError(true)
            }
        }
    }

    const handleCalendarSelect = (dateStr) => {
        setDateInput(formatDateDisplay(dateStr))
        setDateError(false)
        onChange(dateStr)
    }

    // Current displayed label
    const currentLabel = mode === 'specific'
        ? 'Día específico'
        : mode === 'monthly-day'
            ? (selectedMonthDay ? `Cada día ${selectedMonthDay}` : 'Día del mes...')
            : mode === 'custom-days'
                ? (selectedDays.length > 0
                    ? getScheduleLabel(`custom:${sortDays(selectedDays).join(',')}`)
                    : 'Días de la semana...')
                : (SCHEDULE_OPTIONS.find(o => o.value === mode)?.label || 'Diaria')

    return (
        <div className="flex flex-col gap-[var(--space-2)]">
            {!specificOnly && (
                <span id={labelId} className="text-[var(--color-text-muted)] text-xs font-medium">
                    Frecuencia
                </span>
            )}

            {/* Menú de frecuencias — oculto en modo solo fecha */}
            {!specificOnly && (
                <ScheduleDropdown mode={mode} label={currentLabel} labelId={labelId} onSelect={handleOptionSelect} />
            )}

            {mode === 'custom-days' && (
                <WeekdayPicker selectedDays={selectedDays} onToggle={handleDayToggle} />
            )}

            {mode === 'monthly-day' && (
                <MonthDayPicker selectedDay={selectedMonthDay} onSelect={handleMonthDaySelect} />
            )}

            {mode === 'specific' && (
                <SpecificDatePicker
                    value={value}
                    dateInput={dateInput}
                    dateError={dateError}
                    onInputChange={handleDateInputChange}
                    onInputBlur={handleDateInputBlur}
                    onCalendarSelect={handleCalendarSelect}
                />
            )}
        </div>
    )
}

export default FrequencySelector
