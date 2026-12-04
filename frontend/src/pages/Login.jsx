import { useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { supabase } from '../lib/supabase'
import { describeAuthError } from '../lib/errors'
import { Navigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import BrandMark from '../components/ui/BrandMark'
import FullPageLoader from '../components/ui/FullPageLoader'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm'
import EmailConfirmedScreen from '../components/auth/EmailConfirmedScreen'
import { EASE_OUT } from '../lib/motion'
import { APP_URL } from '../lib/config'

const CONFIRM_REDIRECT = `${APP_URL}/confirm`
const legalLinkProps = { target: '_blank', rel: 'noopener noreferrer' }
const legalLink = 'underline underline-offset-2 hover:text-[var(--color-text-tertiary)] transition-colors-base'

const Login = () => {
    const { user, loading } = useAuth()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [isRegister, setIsRegister] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const [justRegistered, setJustRegistered] = useState(false)
    const [emailConfirmed, setEmailConfirmed] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [isForgotPassword, setIsForgotPassword] = useState(false)
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
            if (event === 'SIGNED_IN' && justRegistered) {
                setEmailConfirmed(true)
            }
        })
        return () => subscription.unsubscribe()
    }, [justRegistered])

    if (loading) {
        return <FullPageLoader message="Cargando..." />
    }

    if (user && !justRegistered && !emailConfirmed) return <Navigate to="/" replace />

    if (emailConfirmed) {
        return (
            <EmailConfirmedScreen
                onGoToLogin={() => {
                    setJustRegistered(false)
                    setEmailConfirmed(false)
                    setSuccess(null)
                    supabase.auth.signOut()
                }}
            />
        )
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setSuccess(null)
        setSubmitting(true)
        try {
            if (isRegister) {
                if (password !== confirmPassword) {
                    setError('Las contraseñas no coinciden')
                    setSubmitting(false)
                    return
                }
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: CONFIRM_REDIRECT
                    }
                })
                if (error) throw error
                setSuccess('Cuenta creada. Revisa tu email para confirmar.')
                setJustRegistered(true)
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password })
                if (error) throw error
            }
        } catch (err) {
            setError(describeAuthError(err))
        } finally {
            setSubmitting(false)
        }
    }

    const handleGuestLogin = async () => {
        setError(null)
        setSubmitting(true)
        try {
            const { error } = await supabase.auth.signInAnonymously()
            if (error) throw error
        } catch (err) {
            setError(describeAuthError(err))
        } finally {
            setSubmitting(false)
        }
    }

    const MotionDiv = shouldReduceMotion ? 'div' : motion.div

    const formItemProps = (delay) => shouldReduceMotion ? {} : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, delay, ease: EASE_OUT }
    }

    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] flex items-center justify-center px-[var(--space-4)]">
            <div className="w-full max-w-sm">

                {/* Brand Mark */}
                <BrandMark subtitle="Tu registro diario de actividades" />

                {/* Form Card */}
                <MotionDiv
                    className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-[var(--space-6)]"
                    {...(shouldReduceMotion ? {} : {
                        initial: { opacity: 0, y: 16 },
                        animate: { opacity: 1, y: 0 },
                        transition: { duration: 0.5, delay: 0.1, ease: EASE_OUT }
                    })}
                >
                    {isForgotPassword ? (
                        <ForgotPasswordForm
                            onBack={() => {
                                setIsForgotPassword(false)
                                setError(null)
                                setSuccess(null)
                            }}
                        />
                    ) : (
                        /* ── Login / Register Form ── */
                        <>
                            <h2 className="text-[var(--color-text-secondary)] font-medium text-base mb-[var(--space-5)]">
                                {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
                            </h2>

                            <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-4)]">
                                <MotionDiv {...formItemProps(0.15)}>
                                    <label htmlFor="login-email" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Email</label>
                                    <Input
                                        type="email"
                                        id="login-email"
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder="tu@email.com"
                                    />
                                </MotionDiv>

                                <MotionDiv {...formItemProps(0.2)}>
                                    <label htmlFor="login-password" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Contraseña</label>
                                    <Input
                                        type="password"
                                        id="login-password"
                                        autoComplete={isRegister ? 'new-password' : 'current-password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        placeholder="••••••••"
                                        aria-describedby={isRegister ? 'password-hint' : undefined}
                                    />
                                    {isRegister && (
                                        <p id="password-hint" className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-2)]">Mínimo 6 caracteres.</p>
                                    )}
                                </MotionDiv>

                                {isRegister && (
                                    <MotionDiv {...formItemProps(0.25)}>
                                        <label htmlFor="login-confirm-password" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Confirmar contraseña</label>
                                        <Input
                                            type="password"
                                            id="login-confirm-password"
                                            autoComplete="new-password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required={isRegister}
                                            placeholder="••••••••"
                                        />
                                    </MotionDiv>
                                )}

                                {error && (
                                    <Alert variant="error">{error}</Alert>
                                )}

                                {success && (
                                    <Alert variant="success">{success}</Alert>
                                )}

                                <MotionDiv {...formItemProps(0.25)}>
                                    <Button variant="primary" size="block"
                                        type="submit"
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Cargando...' : isRegister ? 'Crear cuenta' : 'Entrar'}
                                    </Button>
                                </MotionDiv>

                                {isRegister && (
                                    <p className="text-center text-[var(--color-text-disabled)] text-xs leading-relaxed">
                                        Al crear tu cuenta aceptas los{' '}
                                        <Link to="/terminos" className={legalLink} {...legalLinkProps}>Términos</Link>
                                        {' '}y la{' '}
                                        <Link to="/privacidad" className={legalLink} {...legalLinkProps}>Política de privacidad</Link>.
                                    </p>
                                )}
                            </form>

                            {!isRegister && (
                                <p className="text-center mt-[var(--space-3)]">
                                    <button
                                        onClick={() => {
                                            setIsForgotPassword(true)
                                            setError(null)
                                            setSuccess(null)
                                        }}
                                        className="max-sm:min-h-11 text-[var(--color-text-disabled)] hover:text-[var(--color-text-muted)] text-xs transition-colors-base"
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </button>
                                </p>
                            )}

                            <p className="text-center text-[var(--color-text-disabled)] text-sm mt-[var(--space-4)]">
                                {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
                                <button
                                    onClick={() => {
                                        setIsRegister(!isRegister)
                                        setError(null)
                                        setSuccess(null)
                                    }}
                                    className="max-sm:min-h-11 text-[var(--color-text-tertiary)] hover:text-[var(--color-accent-subtle)] transition-colors-base font-medium"
                                >
                                    {isRegister ? 'Inicia sesión' : 'Regístrate'}
                                </button>
                            </p>

                            {!isRegister && (
                                <div className="mt-[var(--space-5)] pt-[var(--space-5)] border-t border-[var(--color-border)]">
                                    <button
                                        onClick={handleGuestLogin}
                                        disabled={submitting}
                                        className="w-full max-sm:min-h-11 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] border border-[var(--color-zinc-700)] hover:border-[var(--color-zinc-600)] rounded-[var(--radius-lg)] py-[var(--space-2)] min-h-10 text-sm transition-colors-base disabled:bg-[var(--color-zinc-800-60)] disabled:text-[var(--color-text-disabled-on-bg)] disabled:border-[var(--color-zinc-800)]"
                                    >
                                        Probar sin cuenta
                                    </button>
                                    <p className="text-center text-[var(--color-text-disabled)] text-xs mt-[var(--space-2)]">
                                        Sin registro. Tus datos se borran al cerrar sesión.
                                    </p>
                                </div>
                            )}

                            {!isRegister && (
                                <p className="text-center text-[var(--color-text-disabled)] text-xs leading-relaxed mt-[var(--space-5)]">
                                    Al entrar o probar sin cuenta aceptas los{' '}
                                    <Link to="/terminos" className={legalLink} {...legalLinkProps}>Términos</Link>
                                    {' '}y la{' '}
                                    <Link to="/privacidad" className={legalLink} {...legalLinkProps}>Política de privacidad</Link>.
                                </p>
                            )}
                        </>
                    )}
                </MotionDiv>

            </div>
        </div>
    )
}

export default Login