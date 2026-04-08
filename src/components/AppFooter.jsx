import { NavLink } from 'react-router-dom'

export default function AppFooter() {
  return (
    <footer className="border-top" style={{ background: '#1a3a2a', color: '#d4e8da' }}>
      <div className="container-xxl py-4">
        <div className="row g-4">
          {/* Cột 1 - Thông tin cơ quan */}
          <div className="col-12 col-md-5">
            <div className="d-flex align-items-center gap-2 mb-2">
              <img src="/logo.svg" alt="Logo TP. Cao Lãnh" style={{ width: 38, height: 38, flexShrink: 0 }} />
              <div>
                <div className="fw-bold" style={{ color: '#fff' }}>UBND Phường Cao Lãnh</div>
                <div className="small" style={{ color: '#9ecab0' }}>Thành phố Cao Lãnh, Tỉnh Đồng Tháp</div>
              </div>
            </div>
            <div className="small mt-2" style={{ color: '#9ecab0', lineHeight: 1.8 }}>
              <div>📍 Số 79 Nguyễn Huệ, Phường Cao Lãnh</div>
              <div>📞 (0277) 385 1234</div>
              <div>✉️ ubnd.phuongcaolanh@dongthap.gov.vn</div>
              <div>🕐 Thứ Hai – Thứ Sáu: 07:00–11:30 | 13:30–17:00</div>
            </div>
          </div>

          {/* Cột 2 - Liên kết nhanh */}
          <div className="col-6 col-md-3">
            <div className="fw-semibold mb-2" style={{ color: '#fff' }}>Liên kết nhanh</div>
            <ul className="list-unstyled small mb-0" style={{ color: '#9ecab0', lineHeight: 2 }}>
              <li><NavLink to="/gioi-thieu" style={{ color: '#9ecab0', textDecoration: 'none' }}>Giới thiệu phường</NavLink></li>
              <li><NavLink to="/tin-tuc" style={{ color: '#9ecab0', textDecoration: 'none' }}>Tin tức – Thông báo</NavLink></li>
              <li><NavLink to="/dich-vu-hanh-chinh" style={{ color: '#9ecab0', textDecoration: 'none' }}>Dịch vụ hành chính</NavLink></li>
              <li><NavLink to="/thu-vien" style={{ color: '#9ecab0', textDecoration: 'none' }}>Thư viện ảnh</NavLink></li>
              <li><NavLink to="/lien-he" style={{ color: '#9ecab0', textDecoration: 'none' }}>Liên hệ – Phản ánh</NavLink></li>
            </ul>
          </div>

          {/* Cột 3 - Cổng dịch vụ công */}
          <div className="col-6 col-md-4">
            <div className="fw-semibold mb-2" style={{ color: '#fff' }}>Cổng dịch vụ công</div>
            <ul className="list-unstyled small mb-0" style={{ color: '#9ecab0', lineHeight: 2 }}>
              <li><a href="https://dichvucong.gov.vn" target="_blank" rel="noreferrer" style={{ color: '#9ecab0', textDecoration: 'none' }}>Cổng DVC Quốc gia</a></li>
              <li><a href="https://dongthap.gov.vn" target="_blank" rel="noreferrer" style={{ color: '#9ecab0', textDecoration: 'none' }}>Cổng TTĐT Đồng Tháp</a></li>
              <li><a href="https://caolanh.dongthap.gov.vn" target="_blank" rel="noreferrer" style={{ color: '#9ecab0', textDecoration: 'none' }}>UBND TP. Cao Lãnh</a></li>
            </ul>
            <div className="mt-3 p-2 rounded-2 small" style={{ background: 'rgba(0,155,91,0.2)', color: '#9ecab0' }}>
              🌸 Đồng Tháp — Miền đất Sen hồng
            </div>
          </div>
        </div>

        <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '1.2rem 0 0.8rem' }} />
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small" style={{ color: '#6a9a7a' }}>
          <span>© {new Date().getFullYear()} — Cổng thông tin điện tử Phường Cao Lãnh, TP. Cao Lãnh, Đồng Tháp</span>
          <NavLink to="/admin" style={{ color: '#6a9a7a', textDecoration: 'none' }}>Trang quản trị</NavLink>
        </div>
      </div>
    </footer>
  )
}
