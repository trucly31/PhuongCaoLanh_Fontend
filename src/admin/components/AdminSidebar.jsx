import { NavLink } from 'react-router-dom'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'

const linkCls = ({ isActive }) =>
  `list-group-item list-group-item-action d-flex align-items-center gap-2 ${isActive ? 'active' : ''}`

const menuItems = [
  { to: '/admin',              end: true, icon: '📊', label: 'Dashboard'      },
  { to: '/admin/articles',     icon: '📰', label: 'Bài viết'         },
  { to: '/admin/categories',   icon: '🗂️', label: 'Danh mục'         },
  { to: '/admin/comments',     icon: '💬', label: 'Bình luận'         },
  { to: '/admin/gallery',      icon: '🖼️', label: 'Thư viện media'   },
  { to: '/admin/services',     icon: '🏛️', label: 'Thủ tục hành chính' },
  { to: '/admin/applications', icon: '📋', label: 'Hồ sơ tiếp nhận'  },
  { to: '/admin/users',        icon: '👤', label: 'Người dùng'        },
  { to: '/admin/audit-logs',   icon: '🔎', label: 'Nhật ký hoạt động' },
]

export default function AdminSidebar() {
  const { user } = useAdminAuth()

  const roleColor = { Admin: '#006241', Editor: '#0d6efd', Viewer: '#6c757d' }
  const roleLabel = { Admin: 'Quản trị viên', Editor: 'Biên tập viên', Viewer: 'Người xem' }

  return (
    <div className="border-end bg-white d-flex flex-column min-vh-100" style={{ minWidth: 0 }}>
      {/* Logo & user info */}
      <div className="p-3 border-bottom">
        <div className="d-flex align-items-center gap-2 mb-2">
          <img src="/logo.svg" alt="Logo TP. Cao Lãnh" style={{ width: 40, height: 40, flexShrink: 0 }} />
          <div className="lh-sm overflow-hidden">
            <div className="fw-bold text-dark" style={{ fontSize: 13 }}>UBND Phường Cao Lãnh</div>
            <div className="small text-muted" style={{ fontSize: 11 }}>TP. Cao Lãnh · Đồng Tháp</div>
          </div>
        </div>

        {user && (
          <div className="p-2 rounded-2 small" style={{ background: '#f0f7f3' }}>
            <div className="fw-semibold text-dark">{user.fullName || user.username}</div>
            <div className="d-flex align-items-center gap-1 mt-1">
              <span
                className="badge rounded-pill"
                style={{ background: roleColor[user.role] ?? '#6c757d', color: '#fff', fontSize: 10 }}
              >
                {roleLabel[user.role] ?? user.role}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="list-group list-group-flush flex-grow-1">
        {menuItems.map(({ to, end, icon, label }) => (
          <NavLink key={to} to={to} end={end} className={linkCls}
            style={({ isActive }) => isActive ? { background: '#e8f5ee', color: '#006241', borderLeft: '3px solid #006241' } : {}}
          >
            <span style={{ fontSize: 15, width: 20, textAlign: 'center', flexShrink: 0 }}>{icon}</span>
            <span className="small">{label}</span>
          </NavLink>
        ))}
      </div>

      {/* Footer */}
      <div className="p-3 border-top small text-muted" style={{ fontSize: 11 }}>
        <div>© {new Date().getFullYear()} Phường Cao Lãnh</div>
        <div className="text-muted">v1.0 — HK2 2025–2026</div>
      </div>
    </div>
  )
}
