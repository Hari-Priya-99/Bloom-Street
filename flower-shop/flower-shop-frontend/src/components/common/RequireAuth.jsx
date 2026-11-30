import { Navigate, useLocation } from 'react-router-dom'
import { useLive } from '../../hooks/useLive.js'
import { isSignedIn } from '../../services/session.js'

export function RequireAuth({ children }) {
  const signedIn = useLive(isSignedIn)
  const location = useLocation()
  if (!signedIn) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  return children
}
