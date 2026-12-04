// Almacén mínimo de avisos. Se puede llamar desde cualquier parte
// (componentes, handlers) sin necesidad de un provider.

const DEFAULT_DURATION = 6000

let toasts = []
let nextId = 1
const listeners = new Set()
const timers = new Map()

const emit = () => listeners.forEach((listener) => listener())

export const subscribe = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export const getToasts = () => toasts

export const dismissToast = (id) => {
    clearTimeout(timers.get(id))
    timers.delete(id)
    toasts = toasts.filter((t) => t.id !== id)
    emit()
}

// action (opcional): { label, onClick } — p. ej. "Deshacer". Al pulsarla se cierra el aviso.
const show = (type, message, { duration = DEFAULT_DURATION, action } = {}) => {
    // Si el mismo aviso ya está visible, se renueva en vez de apilarse
    const existing = toasts.find((t) => t.type === type && t.message === message)
    const id = existing ? existing.id : nextId++

    if (!existing) {
        // Como máximo 3 avisos a la vez; se descarta el más antiguo
        toasts = [...toasts, { id, type, message, action }].slice(-3)
        emit()
    }

    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(() => dismissToast(id), duration))
    return id
}

export const toast = {
    error: (message, options) => show('error', message, options),
    success: (message, options) => show('success', message, options),
}
