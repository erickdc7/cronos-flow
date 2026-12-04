import { motion, useReducedMotion } from 'motion/react'
import { EASE_OUT } from '../../lib/motion'

// Al marcar: el relleno entra con un muelle suave y el ✓ se dibuja trazo a trazo.
// Al desmarcar: todo se deshace rápido y sin rebote (desmarcar no se celebra).
const FILL_IN = { type: 'spring', duration: 0.35, bounce: 0.45 }
const DRAW_IN = { duration: 0.22, delay: 0.1, ease: EASE_OUT }
const OUT = { duration: 0.15, ease: EASE_OUT }
const INSTANT = { duration: 0 }

// Círculo de "hecho" animado.
//   variant: filled (Hoy: círculo que se rellena de verde) · outline (Historial: más discreto, solo trazo)
//   hoverClass: color del aro al pasar el ratón, ligado al grupo del botón que lo contiene
const AnimatedCheck = ({ done, variant = 'filled', hoverClass = '' }) => {
    const reduce = useReducedMotion()
    const fill = reduce ? INSTANT : done ? FILL_IN : OUT
    const draw = reduce ? INSTANT : done ? DRAW_IN : OUT

    if (variant === 'outline') {
        return (
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`w-4 h-5 transition-colors-base ${done ? 'text-[var(--color-accent-subtle)]' : `text-[var(--color-text-disabled)] ${hoverClass}`}`}
            >
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={done ? 2 : 1.5} />
                <motion.path
                    d="m8.5 12.5 2.5 2.5 4.5-5"
                    stroke="currentColor"
                    strokeWidth={2.25}
                    initial={false}
                    animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
                    transition={draw}
                />
            </svg>
        )
    }

    return (
        <span aria-hidden="true" className="relative block w-6 h-6">
            {/* Aro */}
            <span
                className={`absolute inset-0 rounded-[var(--radius-full)] border-2 transition-colors-base ${done
                    ? 'border-[var(--color-accent)]'
                    : `border-[var(--color-text-disabled)] ${hoverClass}`}`}
            />
            {/* Relleno */}
            <motion.span
                className="absolute inset-0 rounded-[var(--radius-full)] bg-[var(--color-accent)]"
                initial={false}
                animate={{ scale: done ? 1 : 0, opacity: done ? 1 : 0 }}
                transition={fill}
            />
            {/* ✓ */}
            <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="absolute inset-0 w-6 h-6"
            >
                <motion.path
                    d="M7.5 12.5 10.5 15.5 16.5 9"
                    stroke="var(--color-zinc-950)"
                    strokeWidth={2.5}
                    initial={false}
                    animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
                    transition={draw}
                />
            </svg>
        </span>
    )
}

export default AnimatedCheck
