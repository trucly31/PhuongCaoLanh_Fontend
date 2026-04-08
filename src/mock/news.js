import { slugify } from '../utils/slugify.js'

const raw = [
  {
    id: 101,
    title: 'Ra quân "Ngày Chủ nhật xanh" — vệ sinh môi trường toàn phường',
    categoryId: 2,
    createdAt: '2026-03-22',
    summary: 'UBND Phường Cao Lãnh phát động chiến dịch tổng vệ sinh môi trường vào sáng Chủ nhật hằng tuần, hướng tới phường đạt chuẩn đô thị văn minh năm 2026.',
    content: `
      <p>Thực hiện Kế hoạch của UBND Thành phố Cao Lãnh về xây dựng đô thị văn minh,
      UBND Phường Cao Lãnh phát động phong trào <strong>"Ngày Chủ nhật xanh"</strong>
      tổ chức vào mỗi sáng Chủ nhật hằng tuần.</p>
      <p>Đề nghị các tổ dân phố, ban điều hành khu phố vận động toàn thể hộ dân
      tham gia dọn vệ sinh trước nhà, thông thoáng cống rãnh và phân loại rác tại nguồn.</p>
      <ul>
        <li>Thời gian: 06:30 – 08:00 mỗi sáng Chủ nhật</li>
        <li>Địa điểm: Toàn bộ các tuyến đường và hẻm trên địa bàn phường</li>
        <li>Vật tư: UBND phường hỗ trợ bao rác, dụng cụ vệ sinh</li>
      </ul>
      <p>Các cá nhân, hộ kinh doanh không thực hiện sẽ bị nhắc nhở theo quy định quản lý đô thị.</p>
    `,
    imageUrl: 'https://picsum.photos/seed/caolanh-env/1200/700',
    featured: true,
  },
  {
    id: 102,
    title: 'Thông báo lịch tiếp công dân định kỳ tháng 4/2026',
    categoryId: 1,
    createdAt: '2026-04-01',
    summary: 'UBND Phường Cao Lãnh thông báo lịch tiếp công dân định kỳ tháng 4/2026 tại trụ sở phường — 79 Nguyễn Huệ, Phường Cao Lãnh.',
    content: `
      <p>Thực hiện quy định về tiếp công dân, UBND Phường Cao Lãnh trân trọng thông báo:</p>
      <ul>
        <li><strong>Lịch định kỳ:</strong> Thứ Năm tuần 2 và tuần 4 hằng tháng (09:00 – 11:00)</li>
        <li><strong>Địa điểm:</strong> Phòng tiếp công dân — 79 Nguyễn Huệ, Phường Cao Lãnh</li>
        <li><strong>Chủ tịch UBND</strong> hoặc <strong>Phó Chủ tịch</strong> trực tiếp tiếp</li>
      </ul>
      <p>Trường hợp cấp bách, công dân có thể liên hệ đường dây nóng <strong>(0277) 385 1234</strong>
      trong giờ hành chính để được hướng dẫn.</p>
    `,
    imageUrl: 'https://picsum.photos/seed/caolanh-meeting/1200/700',
    featured: true,
  },
  {
    id: 103,
    title: 'Hướng dẫn nộp hồ sơ trực tuyến mức độ 4 trên cổng dịch vụ công',
    categoryId: 4,
    createdAt: '2026-03-15',
    summary: 'Từ ngày 01/4/2026, 100% thủ tục hành chính tại Phường Cao Lãnh được thực hiện trực tuyến mức độ 4 trên Cổng Dịch vụ công Quốc gia.',
    content: `
      <p>UBND Phường Cao Lãnh triển khai cung cấp toàn bộ thủ tục hành chính
      trực tuyến mức độ 4 nhằm tạo thuận lợi tối đa cho người dân và doanh nghiệp.</p>
      <h4>Các bước thực hiện:</h4>
      <ol>
        <li>Truy cập: <strong>dichvucong.gov.vn</strong> hoặc cổng thông tin phường</li>
        <li>Đăng nhập bằng tài khoản định danh điện tử (VNeID)</li>
        <li>Chọn thủ tục cần thực hiện, điền thông tin và tải hồ sơ</li>
        <li>Nhận mã tra cứu để theo dõi trạng thái xử lý</li>
      </ol>
      <p>Hỗ trợ: cán bộ phường hỗ trợ miễn phí tại bộ phận một cửa từ Thứ Hai đến Thứ Sáu.</p>
    `,
    imageUrl: 'https://picsum.photos/seed/caolanh-digital/1200/700',
    featured: false,
  },
  {
    id: 104,
    title: 'Trao 120 suất quà hỗ trợ hộ nghèo, gia đình chính sách dịp lễ 30/4',
    categoryId: 3,
    createdAt: '2026-03-28',
    summary: 'Nhân dịp kỷ niệm 51 năm Ngày Giải phóng miền Nam (30/4/1975), UBND và Mặt trận Tổ quốc Phường Cao Lãnh trao 120 phần quà cho hộ nghèo và gia đình có công.',
    content: `
      <p>Chiều ngày 28/3/2026, UBND Phường Cao Lãnh phối hợp Mặt trận Tổ quốc phường
      tổ chức chương trình trao quà hỗ trợ nhân dịp Lễ 30/4 – 1/5.</p>
      <p>Tổng số 120 suất quà, mỗi suất trị giá 500.000 đồng, được trao đến:</p>
      <ul>
        <li>60 hộ gia đình chính sách, người có công với cách mạng</li>
        <li>40 hộ nghèo, cận nghèo theo danh sách xét duyệt</li>
        <li>20 người cao tuổi neo đơn, không nơi nương tựa</li>
      </ul>
      <p>Nguồn kinh phí từ ngân sách phường và vận động xã hội hoá từ các doanh nghiệp,
      nhà hảo tâm trên địa bàn.</p>
    `,
    imageUrl: 'https://picsum.photos/seed/caolanh-welfare/1200/700',
    featured: true,
  },
  {
    id: 105,
    title: 'Kết quả kỳ họp thứ 3 HĐND Phường Cao Lãnh khoá XII năm 2026',
    categoryId: 1,
    createdAt: '2026-03-10',
    summary: 'Kỳ họp thường kỳ HĐND Phường Cao Lãnh khoá XII đã thông qua 5 nghị quyết quan trọng về phát triển kinh tế – xã hội và đảm bảo an ninh trật tự quý II/2026.',
    content: `
      <p>Ngày 10/3/2026, HĐND Phường Cao Lãnh khoá XII tổ chức kỳ họp thứ 3 tại
      Hội trường UBND phường với sự tham dự của 18/21 đại biểu.</p>
      <p>Kỳ họp đã thông qua các nghị quyết về:</p>
      <ul>
        <li>Kế hoạch phát triển kinh tế – xã hội quý II/2026</li>
        <li>Phân bổ ngân sách sự nghiệp giáo dục và y tế</li>
        <li>Triển khai chương trình xây dựng khu phố văn minh đô thị</li>
        <li>Tăng cường công tác phòng, chống tội phạm và tệ nạn xã hội</li>
        <li>Chính sách hỗ trợ hộ nghèo giai đoạn 2026 – 2027</li>
      </ul>
    `,
    imageUrl: 'https://picsum.photos/seed/caolanh-hdnd/1200/700',
    featured: false,
  },
]

export const news = raw.map((n) => ({ ...n, slug: slugify(n.title) + '-' + n.id }))
