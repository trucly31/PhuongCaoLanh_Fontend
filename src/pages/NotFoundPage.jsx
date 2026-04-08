import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="container py-5">
      <div className="text-center">
        <div style={{ fontSize: 64 }}>🌸</div>
        <div className="display-6 fw-bold text-success mt-2">404</div>
        <div className="text-body-secondary mb-1">Trang bạn tìm không tồn tại.</div>
        <div className="text-muted small mb-4">Có thể đường dẫn đã thay đổi hoặc bị xoá.</div>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <Link className="btn btn-success" to="/">🏠 Về trang chủ</Link>
          <Link className="btn btn-outline-success" to="/tin-tuc">📰 Tin tức</Link>
          <Link className="btn btn-outline-secondary" to="/lien-he">📞 Liên hệ</Link>
        </div>
      </div>
    </div>
  )
}
