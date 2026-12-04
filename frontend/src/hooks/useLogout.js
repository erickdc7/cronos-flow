import { useState } from 'react'
import { useAuth } from './useAuth'
import { getActivities, deleteAccount } from '../lib/api'
import { supabase } from '../lib/supabase'
import { clearTodayProgress } from '../lib/todayProgress'
import { DELETE_CONFIRMATION } from '../components/DeleteAccountDialog'

// Cierre de sesión con la salvaguarda de invitado: si una cuenta de invitado
// tiene actividades, antes de salir se pide confirmación (se perderían).
// Un invitado no puede volver a entrar a su cuenta, así que al salir se borra
// de verdad (cuenta y datos) en lugar de dejarla guardada sin acceso.
export const useLogout = () => {
    const { user, logout } = useAuth()
    const [showGuestWarning, setShowGuestWarning] = useState(false)
    const isGuest = Boolean(user?.is_anonymous)

    const leaveAsGuest = async () => {
        try {
            await deleteAccount(DELETE_CONFIRMATION)
            await supabase.auth.signOut({ scope: 'local' })
            clearTodayProgress()
        } catch (err) {
            // Si el borrado falla, al menos se cierra la sesión
            console.error('Error al borrar la cuenta de invitado:', err)
            await logout()
        }
    }

    const requestLogout = async () => {
        if (!isGuest) {
            await logout()
            return
        }
        try {
            const { data } = await getActivities()
            if (data && data.length > 0) {
                setShowGuestWarning(true)
            } else {
                await leaveAsGuest()
            }
        } catch (err) {
            console.error(err)
            setShowGuestWarning(true) // por seguridad, si falla mostrar el aviso
        }
    }

    const confirmLogout = async () => {
        if (isGuest) await leaveAsGuest()
        else await logout()
        setShowGuestWarning(false)
    }

    const cancelLogout = () => setShowGuestWarning(false)

    return { isGuest, requestLogout, showGuestWarning, confirmLogout, cancelLogout }
}
