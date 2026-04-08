import { Navigate, useLocation } from 'react-router-dom'
import { useAdminAuth } from './AdminAuthContext.jsx'

export default function AdminGuard({ roles, children }) {
  const { isAuthed, hasRole } = useAdminAuth()
  const location = useLocation()

  if (!isAuthed) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  if (roles && roles.length > 0 && !hasRole(roles)) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger mb-0">
          Bạn không có quyền truy cập trang này. (Yêu cầu: {roles.join(', ')})
        </div>
      </div>
    )
  }

  return children
}