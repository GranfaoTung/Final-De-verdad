import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { Rol } from '@/types'

interface ProtectedRouteProps {
  children: React.ReactNode
  roles?: Rol[]
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const user = useAuthStore((s) => s.user)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (roles && !roles.includes(user.rol)) {
    return <Navigate to={`/${user.rol}`} replace />
  }

  return <>{children}</>
}
