import { useEffect, useRef } from 'react'

const FOCUSABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'textarea:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',')

// Comportamiento de teclado para diálogos modales:
// - al abrir, el foco entra al diálogo
// - Tab y Shift+Tab no salen de él
// - Esc lo cierra
// - al cerrar, el foco vuelve al control que lo abrió
// Devuelve el ref que debe ponerse en el contenedor del diálogo.
export const useDialog = (isOpen, onClose) => {
    const ref = useRef(null)
    const onCloseRef = useRef(onClose)

    useEffect(() => {
        onCloseRef.current = onClose
    })

    useEffect(() => {
        if (!isOpen) return

        const previouslyFocused = document.activeElement
        const getFocusable = () =>
            ref.current ? [...ref.current.querySelectorAll(FOCUSABLE)] : []

        const first = getFocusable()[0] || ref.current
        first?.focus()

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault()
                onCloseRef.current?.()
                return
            }

            if (e.key !== 'Tab') return

            const focusable = getFocusable()
            if (focusable.length === 0) {
                e.preventDefault()
                return
            }

            const firstEl = focusable[0]
            const lastEl = focusable[focusable.length - 1]
            const active = document.activeElement
            const outside = !ref.current?.contains(active)

            if (e.shiftKey && (active === firstEl || outside)) {
                e.preventDefault()
                lastEl.focus()
            } else if (!e.shiftKey && (active === lastEl || outside)) {
                e.preventDefault()
                firstEl.focus()
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('keydown', handleKeyDown)
            if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
                previouslyFocused.focus()
            }
        }
    }, [isOpen])

    return ref
}
