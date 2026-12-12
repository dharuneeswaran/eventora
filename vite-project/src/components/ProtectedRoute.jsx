
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../AuthContext'

function ProtectedRoute({ adminOnly = false }) {
  const { token, user } = useAuth()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
