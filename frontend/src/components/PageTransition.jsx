import { motion, useReducedMotion } from 'motion/react'
import { EASE_OUT } from '../lib/motion'

const PageTransition = ({ children }) => {
    const shouldReduceMotion = useReducedMotion()

    if (shouldReduceMotion) {
        return <>{children}</>
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.35,
                ease: EASE_OUT
            }}
        >
            {children}
        </motion.div>
    )
}

export default PageTransition
