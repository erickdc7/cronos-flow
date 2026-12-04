import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, KeyRound, Info, Check, Download, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { useLogout } from '../hooks/useLogout'
import { getCatSeeds, getUserCatSeed } from '../lib/catAvatar'
import { describeAuthError, describeError } from '../lib/errors'
import { exportAccount, deleteAccount } from '../lib/api'
import { clearTodayProgress } from '../lib/todayProgress'
import { toISODate } from '../lib/dates'
import { toast } from '../lib/toast'
import { APP_URL } from '../lib/config'
import PageTransition from '../components/PageTransition'
import GuestExitDialog from '../components/GuestExitDialog'
import CatAvatar from '../components/CatAvatar'
import DeleteAccountDialog, { DELETE_CONFIRMATION } from '../components/DeleteAccountDialog'

const RESET_REDIRECT = `${APP_URL}/reset-password`

const formatDate = (iso) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
}

const Row = ({ label, children }) => (
    <div className="flex items-baseline justify-between gap-[var(--space-4)] py-[var(--space-3)] border-b border-[var(--color-border)] last:border-b-0">
        <dt className="text-[var(--color-text-muted)] text-sm flex-shrink-0">{label}</dt>
        <dd className="text-[var(--color-text-secondary)] text-sm text-right min-w-0 break-words">{children}</dd>
    </div>
)

// Configuración: datos de la cuenta que antes estaban siempre visibles en el header
const Account = () => {
    const { user } = useAuth()
    const { isGuest, requestLogout, showGuestWarning, confirmLogout, cancelLogout } = useLogout()
    const [sendingReset, setSendingReset] = useState(false)
    const [resetSent, setResetSent] = useState(false)
    const [pendingSeed, setPendingSeed] = useState(null)
    const currentSeed = getUserCatSeed(user)
    const selectedSeed = pendingSeed ?? currentSeed
    const catSeeds = getCatSeeds(user?.id)
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const [exporting, setExporting] = useState(false)
    const [showDelete, setShowDelete] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState(null)

    // Descarga un JSON con actividades e historial
    const handleExport = async () => {
        setExporting(true)
        try {
            const { data } = await exportAccount()
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = `cronos-flow-${toISODate()}.json`
            document.body.appendChild(link)
            link.click()
            link.remove()
            URL.revokeObjectURL(url)
        } catch (err) {
            console.error('Error al exportar:', err)
            toast.error(describeError(err, 'No se pudieron descargar tus datos. Inténtalo de nuevo.'))
        } finally {
            setExporting(false)
        }
    }

    const handleDeleteAccount = async () => {
        setDeleting(true)
        setDeleteError(null)
        try {
            await deleteAccount(DELETE_CONFIRMATION)
            // El usuario ya no existe: se cierra solo la sesión local (el servidor no la reconocería)
            await supabase.auth.signOut({ scope: 'local' })
            clearTodayProgress()
            toast.success('Tu cuenta y todos tus datos se eliminaron.')
        } catch (err) {
            console.error('Error al eliminar la cuenta:', err)
            setDeleteError(describeError(err, 'No se pudo eliminar la cuenta. Inténtalo de nuevo.'))
            setDeleting(false)
        }
    }

    const handleSendReset = async () => {
        setSendingReset(true)
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: RESET_REDIRECT })
            if (error) throw error
            setResetSent(true)
        } catch (err) {
            console.error('Error al enviar el enlace:', err)
            toast.error(describeAuthError(err))
        } finally {
            setSendingReset(false)
        }
    }

    // La foto se guarda en el perfil de Supabase; el header se actualiza solo al cambiar la sesión
    const handleSelectCat = async (seed) => {
        if (seed === currentSeed || pendingSeed) return
        setPendingSeed(seed)
        try {
            const { error } = await supabase.auth.updateUser({ data: { avatar_seed: seed } })
            if (error) throw error
            toast.success('Foto de perfil actualizada')
        } catch (err) {
            console.error('Error al guardar la foto de perfil:', err)
            toast.error(describeAuthError(err))
        } finally {
            setPendingSeed(null)
        }
    }

    const sectionTitle = 'text-[var(--color-text-secondary)] text-sm font-semibold mb-[var(--space-3)]'

    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] px-[var(--space-4)] py-[var(--space-6)] max-sm:pb-[var(--space-24)]">
            <PageTransition>
                <div className="max-w-2xl mx-auto">
                    <h1 className="text-[var(--color-text-primary)] text-2xl font-semibold tracking-tight mb-[var(--space-8)]">Configuración</h1>

                    {/* Cuenta */}
                    <section aria-labelledby="account-title" className="mb-[var(--space-8)]">
                        <h2 id="account-title" className={sectionTitle}>Cuenta</h2>

                        <div className="flex items-center gap-[var(--space-4)] mb-[var(--space-4)]">
                            <CatAvatar seed={selectedSeed} className="w-14 h-14" />
                            <div className="min-w-0">
                                <p className="text-[var(--color-text-primary)] font-medium truncate">
                                    {isGuest ? 'Invitado' : user?.email}
                                </p>
                                <p className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-1)]">
                                    {isGuest ? 'Cuenta de invitado' : 'Cuenta registrada'}
                                </p>
                            </div>
                        </div>

                        <dl className="border-t border-[var(--color-border)]">
                            <Row label="Miembro desde">{formatDate(user?.created_at)}</Row>
                            <Row label="Zona horaria">{timeZone}</Row>
                        </dl>

                        {isGuest && (
                            <div className="flex items-start gap-[var(--space-3)] mt-[var(--space-4)] text-sm text-[var(--color-warning-text)] bg-[var(--color-warning-bg)] border border-[var(--color-warning-border)] rounded-[var(--radius-lg)] px-[var(--space-4)] py-[var(--space-3)]">
                                <Info aria-hidden="true" className="w-4 h-4 flex-shrink-0 h-5" strokeWidth={2} />
                                <p>Estás probando sin cuenta. Tus actividades se borran al cerrar sesión.</p>
                            </div>
                        )}
                    </section>

                    {/* Foto de perfil */}
                    <section aria-labelledby="avatar-title" className="mb-[var(--space-8)]">
                        <h2 id="avatar-title" className={sectionTitle}>Foto de perfil</h2>
                        <p id="avatar-help" className="text-[var(--color-text-muted)] text-sm mb-[var(--space-4)]">
                            Elige tu gato. Se guarda al instante.
                        </p>
                        <div
                            role="radiogroup"
                            aria-labelledby="avatar-title"
                            aria-describedby="avatar-help"
                            className="grid grid-cols-4 sm:grid-cols-7 gap-[var(--space-3)]"
                        >
                            {catSeeds.map((seed, index) => {
                                const checked = seed === selectedSeed
                                const saving = seed === pendingSeed
                                return (
                                    <label key={seed} className="relative flex justify-center cursor-pointer">
                                        <input
                                            type="radio"
                                            name="cat-avatar"
                                            value={seed}
                                            checked={checked}
                                            onChange={() => handleSelectCat(seed)}
                                            aria-label={`Gato ${index + 1}${index === 0 ? ' (el tuyo por defecto)' : ''}`}
                                            className="peer sr-only"
                                        />
                                        <span
                                            className={`
                                                relative block rounded-[var(--radius-full)] ring-offset-2 ring-offset-[var(--color-bg)] transition-shadow
                                                peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[var(--color-focus)]
                                                ${checked ? 'ring-2 ring-[var(--color-accent)]' : 'ring-1 ring-[var(--color-border)] hover:ring-[var(--color-border-hover)]'}
                                                ${saving ? 'opacity-60' : ''}
                                            `}
                                        >
                                            <CatAvatar seed={seed} className="w-14 h-14" />
                                            {checked && (
                                                <span aria-hidden="true" className="absolute -bottom-[var(--space-1)] -right-[var(--space-1)] w-5 h-5 rounded-[var(--radius-full)] bg-[var(--color-accent)] text-[var(--color-zinc-950)] flex items-center justify-center ring-2 ring-[var(--color-bg)]">
                                                    <Check className="w-3 h-3" strokeWidth={3} />
                                                </span>
                                            )}
                                        </span>
                                    </label>
                                )
                            })}
                        </div>
                    </section>

                    {/* Contraseña */}
                    {!isGuest && (
                        <section aria-labelledby="password-title" className="mb-[var(--space-8)]">
                            <h2 id="password-title" className={sectionTitle}>Contraseña</h2>
                            <p className="text-[var(--color-text-muted)] text-sm mb-[var(--space-3)]">
                                Te enviamos un enlace a tu email para elegir una nueva.
                            </p>
                            {resetSent ? (
                                <p role="status" className="text-[var(--color-accent-text)] text-sm">
                                    Enlace enviado a {user?.email}. Revisa tu bandeja de entrada.
                                </p>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleSendReset}
                                    disabled={sendingReset}
                                    className="flex items-center gap-[var(--space-2)] min-h-10 text-sm font-medium text-[var(--color-text-primary)] bg-[var(--color-bg-input)] border border-[var(--color-zinc-700)] hover:border-[var(--color-zinc-600)] hover:bg-[var(--color-zinc-800)] px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] transition-colors-base disabled:text-[var(--color-text-disabled-on-bg)]"
                                >
                                    <KeyRound aria-hidden="true" className="w-4 h-4" strokeWidth={1.75} />
                                    {sendingReset ? 'Enviando...' : 'Cambiar contraseña'}
                                </button>
                            )}
                        </section>
                    )}

                    {/* Tus datos */}
                    <section aria-labelledby="data-title" className="mb-[var(--space-8)]">
                        <h2 id="data-title" className={sectionTitle}>Tus datos</h2>
                        <p className="text-[var(--color-text-muted)] text-sm mb-[var(--space-3)]">
                            Descarga tus actividades y todo tu historial en un archivo.
                        </p>
                        <button
                            type="button"
                            onClick={handleExport}
                            disabled={exporting}
                            className="flex items-center gap-[var(--space-2)] min-h-10 text-sm font-medium text-[var(--color-text-primary)] bg-[var(--color-bg-input)] border border-[var(--color-zinc-700)] hover:border-[var(--color-zinc-600)] hover:bg-[var(--color-zinc-800)] px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] transition-colors-base disabled:text-[var(--color-text-disabled-on-bg)]"
                        >
                            <Download aria-hidden="true" className="w-4 h-4" strokeWidth={1.75} />
                            {exporting ? 'Preparando...' : 'Descargar mis datos'}
                        </button>
                    </section>

                    {/* Legal */}
                    <section aria-labelledby="legal-title" className="mb-[var(--space-8)]">
                        <h2 id="legal-title" className={sectionTitle}>Legal</h2>
                        <ul className="flex flex-col gap-[var(--space-1)] text-sm">
                            <li><Link to="/privacidad" className="inline-flex items-center min-h-10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] underline underline-offset-2 transition-colors-base">Política de privacidad</Link></li>
                            <li><Link to="/terminos" className="inline-flex items-center min-h-10 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] underline underline-offset-2 transition-colors-base">Términos y condiciones</Link></li>
                        </ul>
                    </section>

                    {/* Sesión */}
                    <section aria-labelledby="session-title" className="mb-[var(--space-10)]">
                        <h2 id="session-title" className={sectionTitle}>Sesión</h2>
                        <button
                            type="button"
                            onClick={requestLogout}
                            className="flex items-center gap-[var(--space-2)] min-h-10 text-sm font-medium text-[var(--color-error)] border border-[var(--color-error-border)] hover:bg-[var(--color-error-bg)] px-[var(--space-4)] py-[var(--space-2)] rounded-[var(--radius-lg)] transition-colors-base"
                        >
                            <LogOut aria-hidden="true" className="w-4 h-4" strokeWidth={1.75} />
                            Cerrar sesión
                        </button>
                    </section>

                    {/* Eliminar cuenta: al final y separado, para no tocarlo por error */}
                    <section aria-labelledby="delete-title" className="border-t border-[var(--color-border)] pt-[var(--space-6)]">
                        <h2 id="delete-title" className={sectionTitle}>Eliminar cuenta</h2>
                        <p className="text-[var(--color-text-muted)] text-sm mb-[var(--space-3)]">
                            Borra tu cuenta y todos tus datos para siempre.
                        </p>
                        <button
                            type="button"
                            onClick={() => { setDeleteError(null); setShowDelete(true) }}
                            className="flex items-center gap-[var(--space-2)] min-h-10 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-error)] px-[var(--space-1)] py-[var(--space-2)] transition-colors-base"
                        >
                            <Trash2 aria-hidden="true" className="w-4 h-4" strokeWidth={1.75} />
                            Eliminar mi cuenta
                        </button>
                    </section>
                </div>
            </PageTransition>

            <GuestExitDialog isOpen={showGuestWarning} onCancel={cancelLogout} onConfirm={confirmLogout} />
            {showDelete && (
                <DeleteAccountDialog
                    onConfirm={handleDeleteAccount}
                    onClose={() => setShowDelete(false)}
                    deleting={deleting}
                    error={deleteError}
                />
            )}
        </div>
    )
}

export default Account
