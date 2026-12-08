import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

// roles is optional, e.g. <PrivateRoute roles={['admin']}>
const PrivateRoute = ({ children, roles }) => {
  const { token, user } = useSelector((state) => state.auth)

  if (!token) return <Navigate to="/login" />
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" />
  return children
}

export default PrivateRoute
