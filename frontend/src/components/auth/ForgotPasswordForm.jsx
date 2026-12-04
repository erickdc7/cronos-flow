import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { describeAuthError } from '../../lib/errors'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { APP_URL } from '../../lib/config'

const RESET_REDIRECT = `${APP_URL}/reset-password`

// "¿Olvidaste tu contraseña?": pide el email y envía el enlace para elegir una nueva
const ForgotPasswordForm = ({ onBack }) => {
    const [email, setEmail] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setSuccess(null)
        setSubmitting(true)
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: RESET_REDIRECT
            })
            if (error) throw error
            setSuccess('Revisa tu email, te enviamos un enlace para restablecer tu contraseña.')
        } catch (err) {
            setError(describeAuthError(err))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div>
            <h2 className="text-[var(--color-text-secondary)] font-medium text-base mb-[var(--space-5)]">Restablecer contraseña</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-4)]">
                <div>
                    <label htmlFor="forgot-email" className="text-[var(--color-text-muted)] text-xs font-medium mb-[var(--space-2)] block">Email</label>
                    <Input
                        type="email"
                        id="forgot-email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="tu@email.com"
                        autoFocus
                    />
                </div>

                {error && <Alert variant="error">{error}</Alert>}
                {success && <Alert variant="success">{success}</Alert>}

                <Button variant="primary" size="block" type="submit" disabled={submitting}>
                    {submitting ? 'Enviando...' : 'Enviar enlace'}
                </Button>

                <button
                    type="button"
                    onClick={onBack}
                    className="text-[var(--color-text-disabled)] hover:text-[var(--color-text-muted)] text-xs transition-colors-base text-center"
                >
                    Volver al login
                </button>
            </form>
        </div>
    )
}

export default ForgotPasswordForm
