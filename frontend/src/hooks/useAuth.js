import { useContext } from 'react'
import { AuthContext } from '../lib/authContext'

// Lee la sesión compartida. Requiere que la app esté dentro de <AuthProvider>.
export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth debe usarse dentro de <AuthProvider>')
    }
    return context
}
