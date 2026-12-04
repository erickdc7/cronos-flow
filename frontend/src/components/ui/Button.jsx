// Botones de texto de la app. Las combinaciones reproducen los estilos que ya usaban las páginas.
//   variant: primary (verde) · ghost (texto atenuado, para Cancelar)
//   size:    sm (acciones dentro de una tarjeta) · md (formularios) · block (ancho completo)
const VARIANTS = {
    primary: 'bg-[var(--color-accent)] text-[var(--color-zinc-950)] hover:bg-[var(--color-accent-hover)] disabled:bg-[var(--color-zinc-800-60)] disabled:text-[var(--color-text-disabled-on-bg)] disabled:cursor-not-allowed',
    ghost: 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]',
}

const SIZES = {
    sm: 'max-sm:min-h-11 max-sm:px-[var(--space-4)] text-xs px-[var(--space-3)] py-[var(--space-2)]',
    md: 'max-sm:min-h-11 text-sm px-[var(--space-4)] py-[var(--space-2)]',
    block: 'w-full text-sm py-[var(--space-2)] min-h-10',
}

// Peso del texto: los botones verdes se marcan más; el de ancho completo, más aún
const WEIGHT = {
    primary: { sm: 'font-medium', md: 'font-medium', block: 'font-semibold' },
    ghost: { sm: '', md: '', block: '' },
}

const Button = ({ variant = 'primary', size = 'md', type = 'button', className = '', ...props }) => (
    <button
        type={type}
        className={[
            'rounded-[var(--radius-lg)] transition-colors-base',
            VARIANTS[variant],
            SIZES[size],
            WEIGHT[variant][size],
            className,
        ].filter(Boolean).join(' ')}
        {...props}
    />
)

export default Button
