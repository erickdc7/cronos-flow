import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getActivities } from '../lib/api'
import { useDialog } from '../hooks/useDialog'
import { CalendarDays, Clock, ListTodo, LogOut, AlertTriangle, X } from 'lucide-react'

const navLinks = [
    { to: '/', label: 'Hoy', icon: Clock },
    { to: '/history', label: 'Historial', icon: CalendarDays },
    { to: '/settings', label: 'Actividades', icon: ListTodo },
]

const Navbar = () => {
    const { user, logout } = useAuth()
    const location = useLocation()
    const [showGuestModal, setShowGuestModal] = useState(false)
    const guestDialogRef = useDialog(showGuestModal, () => setShowGuestModal(false))

    const isActive = (path) => location.pathname === path
    const isGuest = user?.is_anonymous

    const handleLogoutClick = async () => {
        if (isGuest) {
            try {
                const { data } = await getActivities()
                if (data && data.length > 0) {
                    setShowGuestModal(true)
                } else {
                    await logout()
                }
            } catch (err) {
                console.error(err)
                setShowGuestModal(true) // por seguridad, si falla mostrar el modal
            }
        } else {
            logout()
        }
    }

    const handleConfirmExit = async () => {
        await logout()
        setShowGuestModal(false)
    }

    return (
        <>
            <nav className="sticky top-0 z-40 bg-[var(--color-zinc-950-80)] backdrop-blur-xl border-b border-[var(--color-border)]">
                <div className="max-w-4xl mx-auto flex items-center justify-between px-[var(--space-4)] sm:px-[var(--space-6)] h-16">

                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 min-h-11 group">
                        <div className="w-8 h-8 rounded-[var(--radius-lg)] flex items-center justify-center overflow-hidden">
                            <img src="/favicon.png" alt="Cronos Flow" className="w-8 h-8 object-contain" />
                        </div>
                        <span className="text-[var(--color-text-primary)] font-semibold text-sm tracking-tight">
                            Cronos Flow
                        </span>
                    </Link>

                    {/* Navigation Links (desktop / tablet) */}
                    <div className="hidden sm:flex items-center gap-1">
                        {navLinks.map(({ to, label, icon: Icon }) => (
                            <Link
                                key={to}
                                to={to}
                                aria-current={isActive(to) ? 'page' : undefined}
                                className={`
                                    relative flex items-center gap-[var(--space-1-5)] px-[var(--space-3)] py-[var(--space-2)] rounded-[var(--radius-lg)] text-sm font-medium
                                    transition-colors duration-200
                                    ${isActive(to)
                                        ? 'text-[var(--color-text-primary)] bg-[var(--color-bg-nav-active)]'
                                        : 'text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)] hover:bg-[var(--color-zinc-900-40)]'
                                    }
                                `}
                            >
                                <Icon className="w-4 h-4" strokeWidth={isActive(to) ? 2 : 1.5} />
                                <span>{label}</span>
                            </Link>
                        ))}
                    </div>

                    {/* User & Logout */}
                    <div className="flex items-center gap-3">
                        {isGuest ? (
                            <span className="text-[var(--color-warning-text)] text-xs hidden md:flex items-center gap-1 bg-[var(--color-warning-bg)] border border-[var(--color-warning-border)] px-[var(--space-2)] py-[var(--space-1)] rounded-[var(--radius-full)] font-medium">
                                Invitado
                            </span>
                        ) : (
                            <span className="text-[var(--color-text-disabled)] text-xs hidden md:block truncate max-w-[160px]">
                                {user?.email}
                            </span>
                        )}
                        <button
                            onClick={handleLogoutClick}
                            className="flex items-center justify-center gap-[var(--space-1-5)] max-sm:min-w-11 max-sm:min-h-11 max-sm:-mr-[var(--space-2)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors-base text-sm px-[var(--space-2)] py-[var(--space-1-5)] rounded-[var(--radius-lg)] hover:bg-[var(--color-zinc-900-40)]"
                            title="Cerrar sesión"
                            aria-label="Cerrar sesión"
                        >
                            <LogOut className="w-4 h-4" strokeWidth={1.5} />
                            <span className="hidden sm:inline text-xs">Salir</span>
                        </button>
                    </div>

                </div>
            </nav>

            {/* Bottom tab bar (mobile): destinos al alcance del pulgar, con etiqueta */}
            <nav
                aria-label="Navegación principal"
                className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--color-zinc-950-80)] backdrop-blur-xl border-t border-[var(--color-border)] pb-[env(safe-area-inset-bottom)]"
            >
                <div className="flex">
                    {navLinks.map(({ to, label, icon: Icon }) => (
                        <Link
                            key={to}
                            to={to}
                            aria-current={isActive(to) ? 'page' : undefined}
                            className={`
                                flex-1 flex flex-col items-center justify-center gap-[var(--space-1)] h-14 text-[11px] font-medium transition-colors-base
                                ${isActive(to)
                                    ? 'text-[var(--color-text-primary)]'
                                    : 'text-[var(--color-text-muted)]'
                                }
                            `}
                        >
                            <span className={`flex items-center justify-center w-12 h-7 rounded-[var(--radius-full)] transition-colors-base ${isActive(to) ? 'bg-[var(--color-bg-nav-active)]' : ''}`}>
                                <Icon className="w-[18px] h-[18px]" strokeWidth={isActive(to) ? 2 : 1.5} />
                            </span>
                            {label}
                        </Link>
                    ))}
                </div>
            </nav>

            {/* Guest exit warning modal */}
            {showGuestModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-[var(--space-4)]">
                    <div
                        ref={guestDialogRef}
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="guest-exit-title"
                        aria-describedby="guest-exit-message"
                        tabIndex={-1}
                        className="bg-[var(--color-zinc-900)] border border-[var(--color-zinc-800)] rounded-[var(--radius-xl)] p-[var(--space-6)] max-w-sm w-full relative"
                    >
                        <button
                            onClick={() => setShowGuestModal(false)}
                            aria-label="Cerrar"
                            className="absolute top-1 right-1 w-11 h-11 flex items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors-base"
                        >
                            <X className="w-4 h-4" strokeWidth={2} />
                        </button>

                        <div className="w-12 h-12 rounded-[var(--radius-full)] bg-[var(--color-warning-bg)] border border-[var(--color-warning-border)] flex items-center justify-center mb-[var(--space-4)]">
                            <AlertTriangle className="w-6 h-6 text-[var(--color-warning-text)]" strokeWidth={1.5} />
                        </div>

                        <h2 id="guest-exit-title" className="text-[var(--color-text-primary)] font-semibold text-base mb-[var(--space-2)]">
                            Perderás tus datos
                        </h2>
                        <p id="guest-exit-message" className="text-[var(--color-text-muted)] text-sm mb-[var(--space-5)] leading-relaxed">
                            Estás usando una cuenta de invitado. Si sales ahora, todas tus actividades y registros de prueba se perderán para siempre.
                        </p>

                        <div className="flex flex-col gap-2">
                            <button
                                onClick={() => setShowGuestModal(false)}
                                className="w-full min-h-11 bg-[var(--color-accent)] text-[var(--color-zinc-950)] font-semibold py-[var(--space-2-5)] rounded-[var(--radius-lg)] hover:bg-[var(--color-accent-hover)] transition-colors-base text-sm"
                            >
                                Seguir en la app
                            </button>
                            <button
                                onClick={handleConfirmExit}
                                className="w-full min-h-11 text-[var(--color-error)] font-medium py-[var(--space-2-5)] rounded-[var(--radius-lg)] border border-[var(--color-error-border)] hover:bg-[var(--color-error-bg)] transition-colors-base text-sm"
                            >
                                Salir y perder mis datos
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Navbar