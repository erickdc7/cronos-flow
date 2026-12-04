// Frecuencias de las actividades: valores, detección y etiquetas legibles.
// Vive fuera de FrequencySelector para que ese archivo exporte solo el componente
// (Fast Refresh) y para que otras pantallas usen las mismas etiquetas.

export const SCHEDULE_OPTIONS = [
    { value: 'daily', label: 'Diaria' },
    { value: 'weekdays', label: 'Lun - Vie' },
    { value: 'mon-wed-fri', label: 'Lun - Mié - Vie' },
    { value: 'tue-thu', label: 'Mar - Jue' },
    { value: 'weekends', label: 'Sáb - Dom' },
    { value: 'custom-days', label: 'Días de la semana...' },
    { value: 'monthly-day', label: 'Día del mes...' },
    { value: 'specific', label: 'Día específico' },
]

// Check if a schedule value is a specific date
export const isSpecificDate = (schedule) => /^\d{4}-\d{2}-\d{2}$/.test(schedule)

// Check if a schedule value is a custom days-of-week pattern
export const isCustomDays = (schedule) => typeof schedule === 'string' && schedule.startsWith('custom:')

// Check if a schedule value is a monthly day pattern
export const isMonthlyDay = (schedule) => typeof schedule === 'string' && schedule.startsWith('monthly:')

// Format date as DD/MM/YYYY for display
export const formatDateDisplay = (dateStr) => {
    if (!dateStr) return ''
    const [y, m, d] = dateStr.split('-')
    return `${d}/${m}/${y}`
}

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

// Fecha concreta que ya pasó (las actividades de un solo día vencidas)
export const isExpiredSpecificDate = (schedule, today) => isSpecificDate(schedule) && schedule < today

// Mensaje cuando se intenta guardar con la frecuencia a medias
// Aviso suave (no bloquea) cuando el nombre ya existe
export const DUPLICATE_TITLE_MESSAGE = 'Ya tienes una actividad con ese nombre. Puedes guardarla igual.'

export const INCOMPLETE_SCHEDULE_MESSAGE = 'Completa la frecuencia: elige al menos un día, el día del mes o la fecha.'
