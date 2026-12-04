import { motion, useReducedMotion } from 'motion/react'
import { EASE_OUT } from '../../lib/motion'

// Logo de la app (la manzana) sobre el nombre, en las pantallas de acceso:
// login, nueva contraseña y confirmar email
const BrandMark = ({ subtitle }) => {
    const shouldReduceMotion = useReducedMotion()
    const MotionDiv = shouldReduceMotion ? 'div' : motion.div

    return (
        <MotionDiv
            className="flex flex-col items-center mb-[var(--space-8)]"
            {...(shouldReduceMotion ? {} : {
                initial: { opacity: 0, y: -8 },
                animate: { opacity: 1, y: 0 },
                transition: { duration: 0.5, ease: EASE_OUT }
            })}
        >
            <img src="/favicon.png" alt="" className="w-14 h-14 object-contain mb-[var(--space-4)]" />
            <h1 className="text-xl font-semibold text-[var(--color-text-primary)] tracking-tight">Cronos Flow</h1>
            {subtitle && (
                <p className="text-[var(--color-text-disabled)] text-sm mt-[var(--space-1)]">{subtitle}</p>
            )}
        </MotionDiv>
    )
}

export default BrandMark
