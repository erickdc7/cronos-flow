// Validación de datos que llegan del cliente. El formulario ya limita estos campos,
// pero la API puede llamarse directamente, así que el servidor repite las reglas.

const LIMITS = {
    title: 50,
    description: 150,
    note: 200,
}

const SCHEDULE_PATTERN = /^(daily|weekdays|mon-wed-fri|tue-thu|weekends|custom:[0-6](,[0-6]){0,6}|monthly:([1-9]|[12]\d|3[01])|\d{4}-\d{2}-\d{2})$/

const isValidDateString = (value) => {
    const date = new Date(`${value}T00:00:00Z`)
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

// Texto obligatorio: string no vacío tras recortar espacios y dentro del límite
const requiredText = (value, field) => {
    if (typeof value !== 'string' || !value.trim()) return `El campo ${field} es requerido`
    if (value.trim().length > LIMITS[field]) return `El campo ${field} admite como máximo ${LIMITS[field]} caracteres`
    return null
}

// Texto opcional: null, vacío o string dentro del límite
const optionalText = (value, field) => {
    if (value === null || value === undefined || value === '') return null
    if (typeof value !== 'string') return `El campo ${field} debe ser texto`
    if (value.length > LIMITS[field]) return `El campo ${field} admite como máximo ${LIMITS[field]} caracteres`
    return null
}

const schedule = (value) => {
    if (typeof value !== 'string' || !SCHEDULE_PATTERN.test(value)) return 'La frecuencia no es válida'
    if (/^\d{4}-\d{2}-\d{2}$/.test(value) && !isValidDateString(value)) return 'La fecha no es válida'
    return null
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const uuid = (value) => (typeof value === 'string' && UUID_PATTERN.test(value)) ? null : 'Identificador no válido'

// Zona horaria del header X-Timezone; si no es válida se usa la de Lima
const DEFAULT_TIMEZONE = 'America/Lima'
const timezone = (value) => {
    if (typeof value !== 'string' || !value) return DEFAULT_TIMEZONE
    try {
        new Intl.DateTimeFormat('en-CA', { timeZone: value })
        return value
    } catch {
        return DEFAULT_TIMEZONE
    }
}

module.exports = { requiredText, optionalText, schedule, uuid, timezone, isValidDateString }
