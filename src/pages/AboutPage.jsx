import SectionTitle from '../components/SectionTitle.jsx'
import PageHeader from '../components/PageHeader.jsx'
import useSeo from '../hooks/useSeo.js'

export default function AboutPage() {
  useSeo({
    title: 'Giới thiệu | Phường Cao Lãnh — TP. Cao Lãnh, Đồng Tháp',
    description: 'Giới thiệu về Phường Cao Lãnh: lịch sử hình thành, vị trí địa lý, cơ cấu dân cư và cơ sở hạ tầng.',
    canonicalPath: '/gioi-thieu',
  })

  const lanhDao = [
    { chucVu: 'Chủ tịch UBND Phường', hoTen: 'Nguyễn Văn Minh', sdt: '(0277) 385 1234' },
    { chucVu: 'Phó Chủ tịch UBND Phường', hoTen: 'Trần Thị Lan', sdt: '(0277) 385 1235' },
    { chucVu: 'Phó Chủ tịch UBND Phường', hoTen: 'Lê Hoàng Phúc', sdt: '(0277) 385 1236' },
  ]

  return (
    <div className="container py-4">
      <PageHeader
        title="Giới thiệu Phường Cao Lãnh"
        subtitle="Lịch sử, vị trí địa lý, cơ cấu dân cư và định hướng phát triển"
      />

      <div className="row g-4">
        {/* NỘI DUNG CHÍNH */}
        <div className="col-12 col-lg-8">
          <div className="card mb-3">
            <div className="card-body">
              <h3 className="h5 text-success border-bottom pb-2 mb-3">🏛️ Lịch sử hình thành</h3>
              <p className="text-body-secondary">
                Phường Cao Lãnh được thành lập và phát triển cùng với quá trình đô thị hoá của Thành phố Cao Lãnh
                — thủ phủ của Tỉnh Đồng Tháp. Vùng đất này mang đậm truyền thống lịch sử cách mạng hào hùng,
                gắn liền với phong trào đấu tranh của nhân dân Nam Bộ trong hai cuộc kháng chiến chống thực dân và
                đế quốc.
              </p>
              <p className="text-body-secondary">
                Qua nhiều giai đoạn điều chỉnh địa giới hành chính, Phường Cao Lãnh ngày nay là một trong các
                phường trung tâm của Thành phố Cao Lãnh, đóng vai trò quan trọng trong sự phát triển kinh tế,
                văn hoá, xã hội của địa phương.
              </p>

              <h3 className="h5 text-success border-bottom pb-2 mb-3 mt-4">📍 Vị trí địa lý</h3>
              <p className="text-body-secondary">
                Phường Cao Lãnh nằm tại trung tâm Thành phố Cao Lãnh, tỉnh Đồng Tháp — vùng đồng bằng sông Cửu
                Long, tiếp giáp với các phường lân cận và hệ thống giao thông thuỷ bộ thuận tiện. Thành phố Cao
                Lãnh cách Thành phố Hồ Chí Minh khoảng 165 km về phía Tây Nam, nằm bên bờ sông Tiền.
              </p>
              <ul className="text-body-secondary">
                <li>Phía Bắc: giáp Phường 6 và Phường Mỹ Phú</li>
                <li>Phía Nam: giáp sông Cao Lãnh</li>
                <li>Phía Đông: giáp Phường 1 và Phường 2</li>
                <li>Phía Tây: giáp Xã Tân Thuận Tây</li>
              </ul>

              <h3 className="h5 text-success border-bottom pb-2 mb-3 mt-4">👥 Cơ cấu dân cư</h3>
              <p className="text-body-secondary">
                Phường Cao Lãnh có dân số khoảng 19.000 người với hơn 5.400 hộ gia đình, phân bố trong 6 tổ dân
                phố. Cộng đồng dân cư đa dạng, đoàn kết, chủ yếu hoạt động trong lĩnh vực thương mại, dịch vụ,
                tiểu thủ công nghiệp và hành chính sự nghiệp. Tỷ lệ hộ nghèo theo chuẩn đa chiều liên tục giảm
                qua các năm, đạt dưới 1,5% vào năm 2025.
              </p>

              <h3 className="h5 text-success border-bottom pb-2 mb-3 mt-4">🏗️ Cơ sở hạ tầng</h3>
              <p className="text-body-secondary">
                Phường Cao Lãnh có hệ thống giao thông nội bộ được bê tông hoá gần 100%, điện chiếu sáng phủ
                toàn bộ các tuyến đường. Trên địa bàn có: 2 trường mầm non, 1 trường tiểu học, 1 trạm y tế
                phường đạt chuẩn quốc gia, nhiều cơ sở giáo dục tư thục đang hoạt động.
              </p>
              <p className="text-body-secondary">
                Chợ Cao Lãnh — trung tâm thương mại lâu đời của thành phố — nằm trên địa bàn phường, là điểm
                giao thương sầm uất, góp phần thúc đẩy kinh tế địa phương.
              </p>

              <h3 className="h5 text-success border-bottom pb-2 mb-3 mt-4">🎯 Định hướng phát triển</h3>
              <p className="text-body-secondary">
                Giai đoạn 2025–2030, Phường Cao Lãnh tập trung vào: đẩy mạnh chuyển đổi số trong hành chính
                công, cải thiện chỉ số hài lòng của người dân, xây dựng khu phố văn minh–sạch đẹp–an toàn, phát
                triển kinh tế đêm và du lịch nội địa gắn với thương hiệu "Sen hồng Đồng Tháp".
              </p>
            </div>
          </div>

          {/* BAN LÃNH ĐẠO */}
          <div className="card">
            <div className="card-body">
              <h3 className="h5 text-success border-bottom pb-2 mb-3">👔 Ban lãnh đạo UBND Phường</h3>
              <div className="row g-3">
                {lanhDao.map((ld) => (
                  <div className="col-12 col-sm-4" key={ld.hoTen}>
                    <div className="p-3 border rounded-3 text-center">
                      <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-2"
                        style={{ width: 56, height: 56, fontSize: 22 }}>👤</div>
                      <div className="fw-semibold text-dark small">{ld.hoTen}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>{ld.chucVu}</div>
                      <div className="mt-1 small text-success">{ld.sdt}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="col-12 col-lg-4">
          <div className="card mb-3">
            <div className="card-body">
              <div className="fw-semibold mb-3 text-dark">📊 Thông tin cơ bản</div>
              <ul className="list-group list-group-flush">
                {[
                  { k: 'Tên đơn vị', v: 'Phường Cao Lãnh' },
                  { k: 'Thuộc', v: 'TP. Cao Lãnh, Tỉnh Đồng Tháp' },
                  { k: 'Diện tích', v: '2,8 km²' },
                  { k: 'Dân số', v: '~19.000 người' },
                  { k: 'Số hộ gia đình', v: '~5.400 hộ' },
                  { k: 'Tổ dân phố', v: '6 tổ' },
                  { k: 'Mã bưu chính', v: '850000' },
                ].map(x => (
                  <li className="list-group-item px-0 d-flex justify-content-between" key={x.k}>
                    <span className="text-body-secondary small">{x.k}</span>
                    <span className="small fw-semibold text-end" style={{ maxWidth: '55%' }}>{x.v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card mb-3" style={{ background: '#f0f7f3', border: '1px solid #c3e6cb' }}>
            <div className="card-body">
              <div className="fw-semibold mb-2 text-success">🏆 Thành tích nổi bật</div>
              <ul className="small text-body-secondary mb-0 ps-3">
                <li>Danh hiệu <b>Phường văn hoá</b> nhiều năm liên tiếp</li>
                <li>Hoàn thành <b>100%</b> tiêu chí đô thị văn minh 2024</li>
                <li>Tỷ lệ hài lòng dịch vụ hành chính đạt <b>97,3%</b></li>
                <li>Không có hộ tái nghèo giai đoạn 2022–2025</li>
              </ul>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <div className="fw-semibold mb-2 text-dark">📞 Liên hệ nhanh</div>
              <div className="d-grid gap-2">
                <a href="tel:02773851234" className="btn btn-outline-success btn-sm">☎ (0277) 385 1234</a>
                <a href="mailto:ubnd.phuongcaolanh@dongthap.gov.vn" className="btn btn-outline-secondary btn-sm">✉️ Gửi email</a>
                <a href="/lien-he" className="btn btn-success btn-sm">📋 Gửi phản ánh online</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
