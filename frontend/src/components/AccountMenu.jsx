import { useState, useRef, useEffect, useId } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Settings, LogOut } from 'lucide-react'
import { getUserCatSeed } from '../lib/catAvatar'
import CatAvatar from './CatAvatar'
import { EASE_OUT } from '../lib/motion'

// Botón con la inicial del usuario que abre el menú de cuenta
const AccountMenu = ({ user, isGuest, onLogout }) => {
    const [open, setOpen] = useState(false)
    const rootRef = useRef(null)
    const buttonRef = useRef(null)
    const menuId = useId()
    const shouldReduceMotion = useReducedMotion()
    const catSeed = getUserCatSeed(user)

    const close = (returnFocus = false) => {
        setOpen(false)
        if (returnFocus) buttonRef.current?.focus()
    }

    // Al abrir, el foco va a la primera opción; clic fuera cierra el menú
    useEffect(() => {
        if (!open) return
        rootRef.current?.querySelector('[role="menuitem"]')?.focus()

        const handlePointerDown = (e) => {
            if (!rootRef.current?.contains(e.target)) setOpen(false)
        }
        document.addEventListener('pointerdown', handlePointerDown)
        return () => document.removeEventListener('pointerdown', handlePointerDown)
    }, [open])

    const handleKeyDown = (e) => {
        if (!open) return
        const items = [...rootRef.current.querySelectorAll('[role="menuitem"]')]
        const index = items.indexOf(document.activeElement)

        if (e.key === 'Escape') {
            e.preventDefault()
            close(true)
        } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            items[(index + 1) % items.length]?.focus()
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            items[(index - 1 + items.length) % items.length]?.focus()
        } else if (e.key === 'Home') {
            e.preventDefault()
            items[0]?.focus()
        } else if (e.key === 'End') {
            e.preventDefault()
            items[items.length - 1]?.focus()
        } else if (e.key === 'Tab') {
            setOpen(false)
        }
    }

    const itemClass = 'w-full min-h-11 flex items-center gap-[var(--space-3)] px-[var(--space-3)] rounded-[var(--radius-md)] text-sm text-left transition-colors-fast outline-offset-[-2px]'

    return (
        <div ref={rootRef} className="relative flex" onKeyDown={handleKeyDown}>
            {/* flex en el contenedor: sin él, el botón (inline) se apoya en la línea de texto y el avatar queda unos px más arriba */}
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setOpen(prev => !prev)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                aria-label={isGuest ? 'Cuenta de invitado' : `Cuenta de ${user?.email}`}
                className={`
                    tap-target no-press w-9 h-9 rounded-[var(--radius-full)] ring-offset-2 ring-offset-[var(--color-bg)] transition-shadow
                    ${open
                        ? 'ring-2 ring-[var(--color-accent)]'
                        : 'ring-1 ring-[var(--color-border-hover)] hover:ring-[var(--color-accent-border-hover)]'
                    }
                `}
            >
                <CatAvatar seed={catSeed} className="w-9 h-9" />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        id={menuId}
                        role="menu"
                        aria-label="Cuenta"
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
                        transition={{ duration: 0.16, ease: EASE_OUT }}
                        className="absolute right-0 top-[calc(100%+var(--space-2))] z-50 w-64 origin-top-right bg-[var(--color-zinc-900)] border border-[var(--color-border-hover)] rounded-[var(--radius-xl)] shadow-[var(--shadow-2xl)] p-[var(--space-2)]"
                    >
                        <div className="flex items-center gap-[var(--space-3)] px-[var(--space-3)] pt-[var(--space-2)] pb-[var(--space-3)] mb-[var(--space-1)] border-b border-[var(--color-border)]">
                            <CatAvatar seed={catSeed} className="w-9 h-9" />
                            <div className="min-w-0">
                                <p className="text-[var(--color-text-primary)] text-sm font-medium truncate">
                                    {isGuest ? 'Invitado' : user?.email}
                                </p>
                                <p className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-1)]">
                                    {isGuest ? 'Tus datos se borran al salir' : 'Cuenta registrada'}
                                </p>
                            </div>
                        </div>

                        <Link
                            to="/configuracion"
                            role="menuitem"
                            tabIndex={-1}
                            onClick={() => close()}
                            className={`${itemClass} text-[var(--color-text-secondary)] hover:bg-[var(--color-zinc-800-60)] focus-visible:bg-[var(--color-zinc-800-60)]`}
                        >
                            <Settings aria-hidden="true" className="w-4 h-4 text-[var(--color-text-muted)]" strokeWidth={1.75} />
                            Configuración
                        </Link>
                        <button
                            type="button"
                            role="menuitem"
                            tabIndex={-1}
                            onClick={() => {
                                close()
                                onLogout()
                            }}
                            className={`${itemClass} no-press text-[var(--color-error)] hover:bg-[var(--color-error-bg)] focus-visible:bg-[var(--color-error-bg)]`}
                        >
                            <LogOut aria-hidden="true" className="w-4 h-4" strokeWidth={1.75} />
                            Cerrar sesión
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default AccountMenu
