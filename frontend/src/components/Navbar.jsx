import { useEffect, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CalendarDays, Clock, ListTodo, Check } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useLogout } from '../hooks/useLogout'
import { getToday } from '../lib/api'
import { subscribeTodayProgress, getTodayProgress, setTodayProgress } from '../lib/todayProgress'
import AccountMenu from './AccountMenu'
import GuestExitDialog from './GuestExitDialog'

const navLinks = [
    { to: '/', label: 'Hoy', icon: Clock },
    { to: '/history', label: 'Historial', icon: CalendarDays },
    { to: '/settings', label: 'Actividades', icon: ListTodo },
]

// Progreso de hoy junto a la cuenta: lleva a Hoy y se marca al completar el día
const TodayChip = ({ progress }) => {
    if (!progress || progress.total === 0) return null
    const { completed, total } = progress
    const done = completed === total

    return (
        <Link
            to="/"
            aria-label={done ? 'Día completo' : `Hoy: ${completed} de ${total} completadas`}
            className={`
                flex items-center gap-[var(--space-2)] h-8 px-[var(--space-3)] rounded-[var(--radius-full)] font-mono text-xs tabular-nums whitespace-nowrap border transition-colors-base
                ${done
                    ? 'text-[var(--color-zinc-950)] bg-[var(--color-accent)] border-[var(--color-accent)] hover:bg-[var(--color-accent-hover)]'
                    : 'text-[var(--color-accent-text)] bg-[var(--color-accent-bg)] border-[var(--color-accent-border)] hover:bg-[var(--color-accent-bg-hover)]'
                }
            `}
        >
            {done && <Check aria-hidden="true" className="w-3.5 h-3.5" strokeWidth={2.5} />}
            {done ? 'Día completo' : <>{completed}/{total}<span className="font-sans max-sm:hidden"> hoy</span></>}
        </Link>
    )
}

const Navbar = () => {
    const { user } = useAuth()
    const location = useLocation()
    const { isGuest, requestLogout, showGuestWarning, confirmLogout, cancelLogout } = useLogout()
    const progress = useSyncExternalStore(subscribeTodayProgress, getTodayProgress)

    const isActive = (path) => location.pathname === path
    const onToday = location.pathname === '/'

    // Fuera de Hoy, el header pide el progreso al entrar y cada vez que se invalida;
    // en Hoy lo publica la propia página
    useEffect(() => {
        if ((progress && !progress.stale) || onToday) return
        let ignore = false
        getToday()
            .then(({ data }) => {
                if (ignore) return
                const entries = data.entries || []
                setTodayProgress({ completed: entries.filter(e => e.done).length, total: entries.length })
            })
            .catch((err) => console.error('Error al cargar el progreso de hoy:', err))
        return () => { ignore = true }
    }, [progress, onToday])

    return (
        <>
            <header className="sticky top-0 z-40 bg-[var(--color-zinc-950-80)] backdrop-blur-xl border-b border-[var(--color-border)]">
                <div className="max-w-4xl mx-auto h-16 px-[var(--space-4)] sm:px-[var(--space-6)] flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-[var(--space-4)]">

                    {/* Izquierda: destinos (en móvil están en la barra inferior) */}
                    <nav aria-label="Barra superior" className="hidden sm:flex items-center gap-[var(--space-1)] -ml-[var(--space-3)]">
                        {navLinks.map(({ to, label }) => (
                            <Link
                                key={to}
                                to={to}
                                aria-current={isActive(to) ? 'page' : undefined}
                                className={`
                                    relative flex items-center h-11 px-[var(--space-3)] text-sm font-medium transition-colors-base
                                    ${isActive(to)
                                        ? 'text-[var(--color-text-primary)]'
                                        : 'text-[var(--color-text-disabled)] hover:text-[var(--color-text-tertiary)]'
                                    }
                                `}
                            >
                                {label}
                                {isActive(to) && (
                                    <span aria-hidden="true" className="absolute left-[var(--space-3)] right-[var(--space-3)] bottom-[var(--space-1)] h-[2px] rounded-[var(--radius-full)] bg-[var(--color-accent)]" />
                                )}
                            </Link>
                        ))}
                    </nav>

                    {/* Centro: marca */}
                    <Link to="/" className="flex items-center gap-[var(--space-2)] min-h-11 sm:justify-self-center">
                        <img src="/favicon.png" alt="" className="w-7 h-7 object-contain" />
                        <span className="text-[var(--color-text-primary)] font-semibold text-sm tracking-tight">Cronos Flow</span>
                    </Link>

                    {/* Derecha: tu día y tu cuenta */}
                    <div className="flex items-center justify-end gap-[var(--space-3)]">
                        <TodayChip progress={progress} />
                        <AccountMenu user={user} isGuest={isGuest} onLogout={requestLogout} />
                    </div>
                </div>
            </header>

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

            <GuestExitDialog isOpen={showGuestWarning} onCancel={cancelLogout} onConfirm={confirmLogout} />
        </>
    )
}

export default Navbar
