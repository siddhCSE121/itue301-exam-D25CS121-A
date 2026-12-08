import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ requiredRole, redirectTo, children }) {
  const { token, role } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  if (requiredRole && role !== requiredRole) {
    const fallbackRoute = role === 'agent' ? '/agent' : '/my-parcels'
    return <Navigate to={redirectTo || fallbackRoute} replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
