import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { Role } from '@/types/api'

interface RoleRouteProps {
  allow: Role[]
}

/** Redirects to the app root if the current user's role isn't allowed. Use inside a ProtectedRoute subtree. */
export function RoleRoute({ allow }: RoleRouteProps) {
  const user = useAuthStore((s) => s.user)

  if (!user || !allow.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
