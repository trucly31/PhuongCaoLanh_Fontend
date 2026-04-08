import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SectionTitle from '../components/SectionTitle.jsx'
import NewsCard from '../components/NewsCard.jsx'
import useSeo from '../hooks/useSeo.js'
import { listPublicFeatured } from '../storage/publicDb.js'

export default function HomePage() {
  useSeo({
    title: 'Trang chủ | Cổng thông tin Phường Cao Lãnh — TP. Cao Lãnh, Đồng Tháp',
    description: 'Cổng thông tin điện tử Phường Cao Lãnh: tin tức nổi bật, dịch vụ hành chính công, thư viện ảnh.',
    canonicalPath: '/',
  })

  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listPublicFeatured(4)
      .then(setFeatured)
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="container py-5">
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-7">
              <div className="d-inline-flex align-items-center gap-2 mb-3">
                <span className="badge bg-light text-success">Cổng thông tin điện tử</span>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>Thành phố Cao Lãnh · Đồng Tháp</span>
              </div>
              <h1 className="display-6 fw-bold mb-2">UBND Phường Cao Lãnh</h1>
              <p className="lead mb-1" style={{ opacity: 0.95 }}>Cổng thông tin điện tử phục vụ nhân dân</p>
              <p className="mb-4" style={{ opacity: 0.85, fontSize: '0.97rem' }}>
                Tra cứu thủ tục hành chính, nộp hồ sơ trực tuyến, xem thông báo mới và theo dõi hoạt động địa phương.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link className="btn btn-light text-success fw-semibold" to="/dich-vu-hanh-chinh">📋 Tra cứu dịch vụ</Link>
                <Link className="btn btn-outline-light" to="/tin-tuc">Xem tin mới</Link>
              </div>
              <div className="row g-2 mt-4">
                {[
                  { k: 'Giờ làm việc', v: 'Thứ Hai – Thứ Sáu (7:30–11:30, 13:30–17:00)' },
                  { k: 'Địa chỉ',      v: '79 Nguyễn Huệ, Phường Cao Lãnh, TP. Cao Lãnh' },
                ].map(x => (
                  <div className="col-12 col-md-6" key={x.k}>
                    <div className="p-3 rounded-3" style={{ background: 'rgba(255,255,255,0.12)' }}>
                      <div className="small" style={{ opacity: 0.8 }}>{x.k}</div>
                      <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>{x.v}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div className="hero-card rounded-4 shadow-sm p-4">
                <div className="fw-semibold mb-2 text-dark">Thống kê nhanh</div>
                <div className="row g-2">
                  {[
                    { n: '8+',  t: 'Dịch vụ công' },
                    { n: '98%', t: 'Đúng hạn' },
                    { n: '19K', t: 'Nhân khẩu' },
                    { n: '6',   t: 'Tổ dân phố' },
                  ].map(x => (
                    <div className="col-6" key={x.t}>
                      <div className="border rounded-3 p-3 bg-white">
                        <div className="h4 mb-0 text-success">{x.n}</div>
                        <div className="small text-muted">{x.t}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="alert alert-success mt-3 mb-0 small">
                  💡 Nhập mã hồ sơ để tra cứu trạng thái tại <strong>Dịch vụ hành chính</strong>.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THÔNG BÁO NHANH */}
      <section style={{ background: '#006241', color: '#fff' }}>
        <div className="container py-3">
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <span className="badge bg-warning text-dark fw-semibold px-3 py-2 flex-shrink-0">📢 Thông báo</span>
            <span className="small">
              Phường Cao Lãnh triển khai nộp hồ sơ trực tuyến mức độ 4 cho 100% thủ tục hành chính từ tháng 4/2026.
            </span>
            <Link to="/tin-tuc" className="btn btn-sm btn-outline-light ms-auto flex-shrink-0">Xem chi tiết</Link>
          </div>
        </div>
      </section>

      {/* TIN TỨC NỔI BẬT */}
      <section className="container py-4">
        <SectionTitle
          title="Tin tức nổi bật"
          subtitle="Cập nhật hoạt động và thông báo mới nhất từ UBND Phường Cao Lãnh"
          right={<Link className="btn btn-sm btn-outline-success" to="/tin-tuc">Xem tất cả →</Link>}
        />
        <div className="row g-3">
          {loading
            ? [1,2,3,4].map(i => (
                <div className="col-12 col-md-6 col-lg-3" key={i}>
                  <div className="card h-100">
                    <div className="ratio ratio-16x9 skeleton" />
                    <div className="card-body">
                      <div className="skeleton rounded mb-2" style={{ height: 12 }} />
                      <div className="skeleton rounded" style={{ height: 12, width: '70%' }} />
                    </div>
                  </div>
                </div>
              ))
            : featured.length > 0
              ? featured.map(item => (
                  <div className="col-12 col-md-6 col-lg-3" key={item.id}>
                    <NewsCard item={item} />
                  </div>
                ))
              : <div className="col-12"><div className="alert alert-info">Chưa có tin tức nổi bật.</div></div>
          }
        </div>
      </section>

      {/* LIÊN KẾT DỊCH VỤ */}
      <section className="container pb-4">
        <SectionTitle title="Dịch vụ hành chính công" subtitle="Truy cập nhanh các tiện ích và thủ tục phổ biến" />
        <div className="row g-3">
          {[
            { title: 'Nộp hồ sơ trực tuyến',    desc: 'Gửi hồ sơ và theo dõi tiến độ', href: '/dich-vu-hanh-chinh', icon: '📋' },
            { title: 'Tra cứu trạng thái',        desc: 'Kiểm tra kết quả xử lý hồ sơ',  href: '/dich-vu-hanh-chinh', icon: '🔍' },
            { title: 'Thư viện hình ảnh',         desc: 'Ảnh hoạt động văn hoá, xã hội', href: '/thu-vien',           icon: '🖼️' },
            { title: 'Gửi phản ánh, kiến nghị',  desc: 'Phản ánh và nhận hồi đáp',       href: '/lien-he',            icon: '✉️' },
          ].map(x => (
            <div className="col-12 col-md-6 col-lg-3" key={x.title}>
              <Link className="text-decoration-none" to={x.href}>
                <div className="card h-100 shadow-sm" style={{ transition: 'transform 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'none'}
                >
                  <div className="card-body">
                    <div className="mb-2" style={{ fontSize: 28 }}>{x.icon}</div>
                    <div className="fw-semibold text-dark">{x.title}</div>
                    <div className="text-body-secondary small mt-1">{x.desc}</div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* GIỚI THIỆU NGẮN */}
      <section className="pb-5" style={{ background: '#f0f7f3' }}>
        <div className="container py-4">
          <div className="row g-4 align-items-center">
            <div className="col-12 col-lg-7">
              <SectionTitle title="Về Phường Cao Lãnh" subtitle="Đơn vị hành chính phường thuộc Thành phố Cao Lãnh, Tỉnh Đồng Tháp" />
              <p className="text-body-secondary">
                Phường Cao Lãnh nằm ở trung tâm Thành phố Cao Lãnh — thủ phủ Tỉnh Đồng Tháp, vùng đất nổi tiếng với
                cánh đồng sen bát ngát. Phường có diện tích khoảng 2,8 km², dân số gần 19.000 người, gồm 6 tổ dân phố.
              </p>
              <Link to="/gioi-thieu" className="btn btn-success">Tìm hiểu thêm →</Link>
            </div>
            <div className="col-12 col-lg-5">
              <div className="row g-2">
                {[
                  { label: 'Diện tích',    value: '2,8 km²', icon: '🗺️' },
                  { label: 'Dân số',       value: '~19.000', icon: '👥' },
                  { label: 'Tổ dân phố',   value: '6 tổ',   icon: '🏘️' },
                  { label: 'Hộ gia đình',  value: '~5.400', icon: '🏠' },
                ].map(x => (
                  <div className="col-6" key={x.label}>
                    <div className="card text-center p-3">
                      <div style={{ fontSize: 24 }}>{x.icon}</div>
                      <div className="h5 mb-0 text-success mt-1">{x.value}</div>
                      <div className="small text-muted">{x.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
