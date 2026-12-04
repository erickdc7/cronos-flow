// Fecha en formato YYYY-MM-DD según la hora local del usuario (no UTC)
export const toISODate = (date = new Date()) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// Cuántos días atrás se pueden corregir (igual que en el backend)
export const EDIT_WINDOW_DAYS = 7

// Fecha YYYY-MM-DD desplazada n días
export const shiftDate = (dateStr, n) => {
    const d = new Date(dateStr + 'T12:00:00')
    d.setDate(d.getDate() + n)
    return toISODate(d)
}

// Hoy o uno de los últimos EDIT_WINDOW_DAYS días
export const isEditableDate = (dateStr, today = toISODate()) =>
    dateStr <= today && dateStr >= shiftDate(today, -EDIT_WINDOW_DAYS)

// Primera letra en mayúscula ("Martes, 1 de diciembre"), sin tocar el resto como hace
// text-transform: capitalize ("Martes, 1 De Diciembre")
export const capitalizeFirst = (text) => text.charAt(0).toUpperCase() + text.slice(1)

// "martes, 1 de diciembre de 2026" a partir de YYYY-MM-DD
export const formatLongDate = (dateStr) =>
    new Date(dateStr + 'T00:00:00').toLocaleDateString('es-PE', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })

// "mar, 1 dic." a partir de YYYY-MM-DD
export const formatShortDate = (dateStr) =>
    new Date(dateStr + 'T00:00:00').toLocaleDateString('es-PE', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    })
