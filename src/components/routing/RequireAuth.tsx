import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '../../types'
import { useCurrentUser } from '../../store/selectors'
import { dashboardPath } from '../../lib/constants'

export function RequireAuth({ roles }: { roles?: Role[] }) {
  const user = useCurrentUser()
  const location = useLocation()

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboardPath(user.role)} replace />
  }

  return <Outlet />
}

export function GuestOnly() {
  const user = useCurrentUser()
  if (user) return <Navigate to={dashboardPath(user.role)} replace />
  return <Outlet />
}
