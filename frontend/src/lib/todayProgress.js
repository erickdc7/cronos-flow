// Progreso del día compartido entre Hoy (que lo publica) y el header (que lo muestra).
// null = todavía no se sabe.

let progress = null
const listeners = new Set()

export const subscribeTodayProgress = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export const getTodayProgress = () => progress

const notify = () => listeners.forEach((listener) => listener())

export const setTodayProgress = (next) => {
    if (next && progress && !progress.stale && next.completed === progress.completed && next.total === progress.total) return
    progress = next
    notify()
}

// Las actividades cambiaron fuera de Hoy: el header conserva la cifra mientras la vuelve a pedir
export const invalidateTodayProgress = () => {
    if (!progress || progress.stale) return
    progress = { ...progress, stale: true }
    notify()
}

export const clearTodayProgress = () => setTodayProgress(null)
