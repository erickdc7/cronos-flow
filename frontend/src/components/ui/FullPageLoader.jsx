import LoadingSpinner from '../LoadingSpinner'

// Pantalla completa de carga (mientras llega la sesión o los datos de una página)
const FullPageLoader = ({ message, size }) => (
    <div className="min-h-[100dvh] flex items-center justify-center bg-[var(--color-bg)]">
        <LoadingSpinner message={message} size={size} />
    </div>
)

export default FullPageLoader
