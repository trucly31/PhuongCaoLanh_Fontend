import { NavLink } from 'react-router-dom'

const navLinkClass = ({ isActive }) =>
  `nav-link px-2 ${isActive ? 'active fw-semibold' : 'text-body'}`

export default function AppNavbar() {
  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top">
      <div className="container-xxl py-1">
        <NavLink className="navbar-brand d-flex align-items-center gap-2" to="/">
          <img src="/logo.svg" alt="Logo TP. Cao Lãnh" style={{ width: 42, height: 42, flexShrink: 0 }} />
          <div className="d-flex flex-column lh-sm">
            <span className="fw-bold" style={{ fontSize: 15 }}>UBND Phường Cao Lãnh</span>
            <span className="small text-muted" style={{ fontSize: 11 }}>Thành phố Cao Lãnh — Tỉnh Đồng Tháp</span>
          </div>
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/">Trang chủ</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/gioi-thieu">Giới thiệu</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/tin-tuc">Tin tức</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/dich-vu-hanh-chinh">Dịch vụ hành chính</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/thu-vien">Thư viện</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/lien-he">Liên hệ</NavLink>
            </li>

            <li className="nav-item ms-lg-3 mt-2 mt-lg-0">
              <a className="btn btn-outline-success btn-sm" href="tel:02773851234">
                ☎ (0277) 385 1234
              </a>
            </li>
            <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
              <NavLink className="btn btn-success btn-sm" to="/lien-he">
                Gửi phản ánh
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
