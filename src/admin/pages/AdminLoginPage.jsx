import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'

export default function AdminLoginPage() {
  const { isAuthed, login } = useAdminAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/admin'

  if (isAuthed) return <Navigate to="/admin" replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ tài khoản và mật khẩu.')
      return
    }
    setLoading(true)
    const res = await login({ username, password })
    setLoading(false)
    if (!res.ok) {
      setError(res.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại.')
      return
    }
    navigate(from, { replace: true })
  }

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: 'linear-gradient(135deg, #004d33 0%, #006241 50%, #009b5b 100%)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-7 col-lg-5 col-xl-4">

            {/* Header */}
            <div className="text-center mb-4">
              <img src="/logo.svg" alt="Logo TP. Cao Lãnh" className="mb-3" style={{ width: 64, height: 64 }} />
              <div className="fw-bold text-white h5 mb-0">UBND Phường Cao Lãnh</div>
              <div className="small" style={{ color: 'rgba(255,255,255,0.7)' }}>Thành phố Cao Lãnh · Tỉnh Đồng Tháp</div>
            </div>

            <div className="card shadow-lg">
              <div className="card-body p-4">
                <div className="text-center mb-4">
                  <div className="fw-bold text-dark h6 mb-1">Đăng nhập Hệ thống quản trị</div>
                  <div className="small text-muted">Dành cho cán bộ UBND Phường Cao Lãnh</div>
                </div>

                {error && (
                  <div className="alert alert-danger small py-2">{error}</div>
                )}

                <form onSubmit={onSubmit} noValidate>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Tên đăng nhập</label>
                    <input
                      className="form-control"
                      placeholder="Nhập tên đăng nhập"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      autoFocus
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label small fw-semibold">Mật khẩu</label>
                    <input
                      className="form-control"
                      type="password"
                      placeholder="Nhập mật khẩu"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                  </div>

                  <button className="btn btn-success w-100 fw-semibold" disabled={loading} type="submit">
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm me-2" />Đang xác thực...</>
                    ) : '🔐 Đăng nhập'}
                  </button>
                </form>

                <hr className="my-3" />

                <div className="small text-muted text-center">
                  Quên mật khẩu? Liên hệ quản trị viên hệ thống<br/>
                  <strong>(0277) 385 1234</strong>
                </div>
              </div>
            </div>

            <div className="text-center small mt-3" style={{ color: 'rgba(255,255,255,0.55)' }}>
              © {new Date().getFullYear()} — Cổng thông tin điện tử Phường Cao Lãnh
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
