import { createContext } from 'react'

// Sesión compartida por toda la app (la provee AuthProvider, la lee useAuth)
export const AuthContext = createContext(null)
