import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { XCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm'
import { describeAuthError } from '../lib/errors'
import BrandMark from '../components/ui/BrandMark'
import FullPageLoader from '../components/ui/FullPageLoader'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import { EASE_OUT } from '../lib/motion'
import Input from '../components/ui/Input'

// Si el enlace no trae una sesión válida en este tiempo, se da por inválido
const LINK_TIMEOUT_MS = 8000

// Supabase avisa en la URL (hash o query) cuando el enlace expiró o ya se usó,
// p. ej. #error=access_denied&error_code=otp_expired
const urlHasAuthError = () => {
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const query = new URLSearchParams(window.location.search)
    return hash.has('error') || hash.has('error_code') || query.has('error') || query.has('error_code')
}

const ResetPassword = () => {
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    // checking: esperando a Supabase | ready: formulario | invalid: enlace expirado o usado
    const [status, setStatus] = useState(() => (urlHasAuthError() ? 'invalid' : 'checking'))
    const [requestingNewLink, setRequestingNewLink] = useState(false)
    const navigate = useNavigate()
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        if (status !== 'checking') return

        // Supabase procesa el enlace de la URL y dispara PASSWORD_RECOVERY
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
            if (event === 'PASSWORD_RECOVERY') setStatus('ready')
        })

        // Por si el evento ya ocurrió antes de suscribirnos
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) setStatus('ready')
        })

        // Sin sesión de recuperación a tiempo: el enlace no sirve
        const timeout = setTimeout(() => {
            setStatus(current => (current === 'checking' ? 'invalid' : current))
        }, LINK_TIMEOUT_MS)

        return () => {
            subscription.unsubscribe()
            clearTimeout(timeout)
        }
    }, [status])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)

        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden')
            return
        }

        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres')
            return
        }

        setSubmitting(true)
        try {
            const { error } = await supabase.auth.updateUser({ password })
            if (error) throw error
            setSuccess('Contraseña actualizada correctamente. Redirigiendo...')
            await supabase.auth.signOut()
            setTimeout(() => navigate('/login'), 2000)
        } catch (err) {
            setError(describeAuthError(err))
        } finally {
            setSubmitting(false)
        }
    }

    const MotionDiv = shouldReduceMotion ? 'div' : motion.div

    if (status === 'checking') {
        return (
            <FullPageLoader message="Verificando enlace..." />
        )
    }

    const cardMotion = shouldReduceMotion ? {} : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, delay: 0.1, ease: EASE_OUT }
    }
    const cardClass = 'bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-6)]'

    if (status === 'invalid') {
        return (
            <div className="min-h-[100dvh] bg-[var(--color-bg)] flex items-center justify-center px-[var(--space-4)]">
                <div className="w-full max-w-sm">
                    <BrandMark />
                    <MotionDiv className={cardClass} {...cardMotion}>
                        {requestingNewLink ? (
                            <ForgotPasswordForm onBack={() => navigate('/login')} />
                        ) : (
                            <div className="flex flex-col items-center gap-[var(--space-4)] text-center">
                                <div className="w-14 h-14 rounded-[var(--radius-full)] bg-[var(--color-red-500-10)] border border-[var(--color-red-500-20)] flex items-center justify-center">
                                    <XCircle className="w-7 h-7 text-[var(--color-error)]" strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h2 className="text-[var(--color-text-primary)] font-semibold text-lg mb-[var(--space-2)]">
                                        Enlace inválido o expirado
                                    </h2>
                                    <p className="text-[var(--color-text-disabled)] text-sm">
                                        Este enlace ya se usó o caducó. Pide uno nuevo para cambiar tu contraseña.
                                    </p>
                                </div>
                                <Button variant="primary" size="block" onClick={() => setRequestingNewLink(true)}>
                                    Pedir un enlace nuevo
                                </Button>
                                <button
                                    type="button"
                                    onClick={() => navigate('/login')}
                                    className="text-[var(--color-text-disabled)] hover:text-[var(--color-text-muted)] text-xs transition-colors-base"
                                >
                                    Volver al login
                                </button>
                            </div>
                        )}
                    </MotionDiv>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] flex items-center justify-center px-[var(--space-4)]">
            <div className="w-full max-w-sm">

                {/* Brand Mark */}
                <BrandMark subtitle="Establece tu nueva contraseña" />

                {/* Form Card */}
                <MotionDiv className={cardClass} {...cardMotion}>
                    <h2 className="text-[var(--color-text-secondary)] font-medium text-base mb-[var(--space-5)]">Nueva contraseña</h2>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-4)]">
                        <div>
                            <label htmlFor="reset-password" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Nueva contraseña</label>
                            <Input
                                type="password"
                                id="reset-password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoFocus
                                placeholder="••••••••"
                            />
                        </div>

                        <div>
                            <label htmlFor="reset-confirm-password" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Confirmar contraseña</label>
                            <Input
                                type="password"
                                id="reset-confirm-password"
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                            />
                        </div>

                        {error && (
                            <Alert variant="error">{error}</Alert>
                        )}

                        {success && (
                            <Alert variant="success">{success}</Alert>
                        )}

                        <Button variant="primary" size="block"
                            type="submit"
                            disabled={submitting}
                        >
                            {submitting ? 'Guardando...' : 'Actualizar contraseña'}
                        </Button>
                    </form>
                </MotionDiv>

            </div>
        </div>
    )
}

export default ResetPassword