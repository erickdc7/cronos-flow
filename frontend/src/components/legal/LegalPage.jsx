import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

// Fecha de la última revisión de los textos legales
export const LEGAL_UPDATED = '4 de diciembre de 2026'
export const CONTACT_URL = 'https://github.com/erickdc7'
export const REPO_URL = 'https://github.com/erickdc7/cronos-flow'

// Bloques de texto con el estilo de las páginas legales
export const Section = ({ title, children }) => (
    <section className="mb-[var(--space-8)]">
        <h2 className="text-[var(--color-text-primary)] text-base font-semibold mb-[var(--space-3)]">{title}</h2>
        <div className="flex flex-col gap-[var(--space-3)] text-[var(--color-text-tertiary)] text-sm leading-relaxed">
            {children}
        </div>
    </section>
)

export const List = ({ children }) => (
    <ul className="list-disc pl-[var(--space-5)] flex flex-col gap-[var(--space-2)] marker:text-[var(--color-text-disabled)]">
        {children}
    </ul>
)

export const ExternalLink = ({ href, children }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[var(--color-accent-text)] hover:text-[var(--color-accent-text-hover)] underline underline-offset-2"
    >
        {children}
    </a>
)

export const InternalLink = ({ to, children }) => (
    <Link to={to} className="text-[var(--color-accent-text)] hover:text-[var(--color-accent-text-hover)] underline underline-offset-2">
        {children}
    </Link>
)

// Página pública (se ve con o sin sesión) para Términos y Privacidad
const LegalPage = ({ title, intro, children, otherLink }) => {
    const { user } = useAuth()
    const back = user ? { to: '/configuracion', label: 'Volver a Configuración' } : { to: '/login', label: 'Volver al inicio' }

    return (
        <div className="min-h-[100dvh] bg-[var(--color-bg)] px-[var(--space-4)] py-[var(--space-6)] max-sm:pb-[var(--space-24)]">
            <article className="max-w-2xl mx-auto">
                <Link
                    to={back.to}
                    className="inline-flex items-center gap-[var(--space-2)] min-h-11 text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] text-sm transition-colors-base mb-[var(--space-4)]"
                >
                    <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    {back.label}
                </Link>

                <header className="mb-[var(--space-8)]">
                    {!user && (
                        <div className="flex items-center gap-[var(--space-2)] mb-[var(--space-5)]">
                            <img src="/favicon.png" alt="" className="w-7 h-7 object-contain" />
                            <span className="text-[var(--color-text-secondary)] text-sm font-semibold">Cronos Flow</span>
                        </div>
                    )}
                    <h1 className="text-[var(--color-text-primary)] text-2xl font-semibold tracking-tight">{title}</h1>
                    <p className="text-[var(--color-text-disabled)] text-xs mt-[var(--space-2)]">Última actualización: {LEGAL_UPDATED}</p>
                    {intro && (
                        <p className="text-[var(--color-text-muted)] text-sm leading-relaxed mt-[var(--space-4)]">{intro}</p>
                    )}
                </header>

                {children}

                <footer className="border-t border-[var(--color-border)] pt-[var(--space-5)] mt-[var(--space-10)] text-xs text-[var(--color-text-disabled)]">
                    Consulta también: <InternalLink to={otherLink.to}>{otherLink.label}</InternalLink>
                </footer>
            </article>
        </div>
    )
}

export default LegalPage
