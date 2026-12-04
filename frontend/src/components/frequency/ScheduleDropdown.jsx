import { useState, useRef, useEffect, useId } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { SCHEDULE_OPTIONS } from '../../lib/schedule'

// Menú desplegable de frecuencias (listbox accesible con teclado)
const ScheduleDropdown = ({ mode, label, labelId, onSelect }) => {
    const [open, setOpen] = useState(false)
    const rootRef = useRef(null)
    const triggerRef = useRef(null)
    const listboxId = useId()

    // Al abrir el menú, el foco va a la opción activa para poder moverse con flechas
    useEffect(() => {
        if (!open) return
        const options = rootRef.current?.querySelectorAll('[role="option"]')
        const selected = rootRef.current?.querySelector('[role="option"][aria-selected="true"]')
        ;(selected || options?.[0])?.focus()
    }, [open])

    // Clic fuera: cerrar el menú
    useEffect(() => {
        const handleClick = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    const close = () => {
        setOpen(false)
        triggerRef.current?.focus()
    }

    const handleKeyDown = (e) => {
        if (!open) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                setOpen(true)
            }
            return
        }

        const options = [...rootRef.current.querySelectorAll('[role="option"]')]
        const index = options.indexOf(document.activeElement)

        if (e.key === 'Escape') {
            // Solo cierra el menú, no el diálogo que lo contenga
            e.preventDefault()
            e.stopPropagation()
            e.nativeEvent.stopImmediatePropagation()
            close()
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
            setOpen(false)
        }
    }

    const handleSelect = (value) => {
        close()
        onSelect(value)
    }

    return (
        <div className="relative" ref={rootRef} onKeyDown={handleKeyDown}>
            <button
                ref={triggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listboxId : undefined}
                aria-labelledby={labelId}
                onClick={() => setOpen(prev => !prev)}
                className={`
                    no-press w-full flex items-center justify-between bg-[var(--color-bg-input)] text-[var(--color-text-primary)] rounded-[var(--radius-lg)] px-[var(--space-4)] py-[var(--space-2)] min-h-10 border text-sm transition-colors-base text-left
                    ${open
                        ? 'border-[var(--color-border-focus)] ring-1 ring-[var(--color-accent-ring)]'
                        : 'border-[var(--color-border-input)] hover:border-[var(--color-border-focus)]'
                    }
                `}
            >
                <span>{label}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-[var(--color-text-disabled)] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} strokeWidth={2} />
            </button>

            {open && (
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
                                onClick={() => handleSelect(opt.value)}
                                className={`
                                    no-press max-sm:min-h-11 w-full flex items-center justify-between px-[var(--space-4)] py-[var(--space-2)] min-h-10 text-sm transition-colors duration-150 text-left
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
    )
}

export default ScheduleDropdown
