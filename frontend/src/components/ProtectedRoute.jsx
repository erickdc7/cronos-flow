import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import FullPageLoader from './ui/FullPageLoader'

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <FullPageLoader message="Cargando..." />
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedRoute