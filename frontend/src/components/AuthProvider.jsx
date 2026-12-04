import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { AuthContext } from '../lib/authContext'
import { clearTodayProgress } from '../lib/todayProgress'

const logout = async () => {
    await supabase.auth.signOut()
    clearTodayProgress()
}

// Una sola suscripción a la sesión para toda la app. Antes cada componente que
// usaba useAuth abría la suya y volvía a empezar en "cargando" al montarse.
const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Verificar si hay sesión activa al cargar
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null)
            setLoading(false)
        })

        // Escuchar cambios de sesión (login, logout)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                // Al cambiar de usuario, el progreso del anterior deja de valer
                if (!session) clearTodayProgress()
                setUser(session?.user ?? null)
                setLoading(false)
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    const value = useMemo(() => ({ user, loading, logout }), [user, loading])

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
