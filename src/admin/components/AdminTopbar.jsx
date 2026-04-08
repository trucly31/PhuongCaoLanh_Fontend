import { useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'

export default function AdminTopbar() {
  const { user, logout } = useAdminAuth()
  const navigate = useNavigate()

  const onLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="bg-white border-bottom">
      <div className="container-fluid py-2 px-3 px-lg-4 d-flex justify-content-between align-items-center">
        <div>
          <span className="fw-semibold text-dark" style={{ fontSize: 14 }}>Hệ thống quản trị nội dung</span>
          <span className="ms-2 small text-muted d-none d-md-inline">— Phường Cao Lãnh, TP. Cao Lãnh, Đồng Tháp</span>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div className="text-end lh-sm d-none d-sm-block">
            <div className="small text-muted" style={{ fontSize: 11 }}>Xin chào</div>
            <div className="fw-semibold small">{user?.fullName || user?.username || '—'}</div>
          </div>
          <button className="btn btn-outline-success btn-sm" type="button" onClick={() => navigate('/')}>
            🌐 Website
          </button>
          <button className="btn btn-outline-danger btn-sm" type="button" onClick={onLogout}>
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  )
}
