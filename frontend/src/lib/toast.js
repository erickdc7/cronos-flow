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

// Quita avisos. onDismiss se llama siempre que el aviso se cierra sin pulsar su acción
// (se acabó el tiempo, se cerró con la X o lo desplazó uno nuevo).
const remove = (ids, { runOnDismiss = true } = {}) => {
    const removed = toasts.filter((t) => ids.includes(t.id))
    if (removed.length === 0) return
    removed.forEach((t) => {
        clearTimeout(timers.get(t.id))
        timers.delete(t.id)
    })
    toasts = toasts.filter((t) => !ids.includes(t.id))
    emit()
    if (runOnDismiss) removed.forEach((t) => t.onDismiss?.())
}

export const dismissToast = (id) => remove([id])

// Pulsar la acción cierra el aviso sin llamar a onDismiss
export const runToastAction = (id) => {
    const target = toasts.find((t) => t.id === id)
    if (!target) return
    remove([id], { runOnDismiss: false })
    target.action?.onClick()
}

// action (opcional): { label, onClick } — p. ej. "Deshacer". Al pulsarla se cierra el aviso.
// onDismiss (opcional): se llama cuando el aviso se cierra sin pulsar la acción.
const show = (type, message, { duration = DEFAULT_DURATION, action, onDismiss } = {}) => {
    // Si el mismo aviso ya está visible, se renueva en vez de apilarse
    const existing = toasts.find((t) => t.type === type && t.message === message)
    const id = existing ? existing.id : nextId++

    if (!existing) {
        toasts = [...toasts, { id, type, message, action, onDismiss }]
        emit()
        // Como máximo 3 avisos a la vez; se descarta el más antiguo
        if (toasts.length > 3) remove(toasts.slice(0, toasts.length - 3).map((t) => t.id))
    }

    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(() => dismissToast(id), duration))
    return id
}

export const isToastOpen = (id) => toasts.some((t) => t.id === id)

// Cambia el texto de un aviso abierto y vuelve a empezar su cuenta atrás.
// Devuelve false si el aviso ya se cerró.
export const updateToast = (id, message, { duration = DEFAULT_DURATION } = {}) => {
    if (!isToastOpen(id)) return false
    toasts = toasts.map((t) => (t.id === id ? { ...t, message } : t))
    emit()
    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(() => dismissToast(id), duration))
    return true
}

export const toast = {
    error: (message, options) => show('error', message, options),
    success: (message, options) => show('success', message, options),
}
