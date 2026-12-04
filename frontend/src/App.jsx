import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Today from './pages/Today'
import History from './pages/History'
import Settings from './pages/Settings'
import ResetPassword from './pages/ResetPassword'
import Confirm from './pages/Confirm'
import Account from './pages/Account'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Toaster from './components/Toaster'
import AuthProvider from './components/AuthProvider'
import FullPageLoader from './components/ui/FullPageLoader'

const AppContent = () => {
  const { user, loading } = useAuth()
  const location = useLocation()

  const isResetPassword = location.pathname === '/reset-password'
  const isConfirm = location.pathname === '/confirm'

  if (loading) {
    return (
      <FullPageLoader message="Cargando..." size="large" />
    )
  }

  return (
    <>
      {user && !isResetPassword && !isConfirm && <Navbar />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Today />
          </ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } />
        <Route path="/configuracion" element={
          <ProtectedRoute>
            <Account />
          </ProtectedRoute>
        } />
        <Route path="/confirm" element={<Confirm />} />
        <Route path="/privacidad" element={<Privacy />} />
        <Route path="/terminos" element={<Terms />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
      <Toaster />
    </BrowserRouter>
  )
}

export default App