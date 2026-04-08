export const applicationStatuses = [
  'Submitted',   // Người dân gửi
  'Received',    // Đã tiếp nhận
  'Processing',  // Đang xử lý
  'Completed',   // Hoàn thành
  'Rejected',    // Từ chối / yêu cầu bổ sung
]

export function statusLabel(st) {
  const map = {
    Submitted:  'Đã gửi',
    Received:   'Đã tiếp nhận',
    Processing: 'Đang xử lý',
    Completed:  'Hoàn thành',
    Rejected:   'Từ chối / bổ sung',
  }
  return map[st] || st
}

export function statusTone(st) {
  if (st === 'Completed')  return 'success'
  if (st === 'Processing') return 'warning'
  if (st === 'Received')   return 'primary'
  if (st === 'Submitted')  return 'secondary'
  if (st === 'Rejected')   return 'danger'
  return 'light'
}

export const initialApplications = [
  {
    id: 'HS260401001',
    serviceId: 'DV001',
    serviceName: 'Xác nhận thường trú / tạm trú',
    applicantName: 'Nguyễn Thị Hoa',
    phone: '0901234567',
    note: 'Xin xác nhận thường trú để làm thủ tục vay vốn ngân hàng.',
    status: 'Received',
    createdAt: '2026-04-01',
    updatedAt: '2026-04-01',
    assignedTo: 'le.phuc',
    history: [
      { at: '2026-04-01 08:05', by: 'public', action: 'Submitted' },
      { at: '2026-04-01 09:30', by: 'le.phuc', action: 'Received' },
    ],
  },
  {
    id: 'HS260330002',
    serviceId: 'DV002',
    serviceName: 'Đăng ký khai sinh',
    applicantName: 'Trần Văn Bình',
    phone: '0912345678',
    note: 'Khai sinh cho con trai sinh ngày 20/3/2026 tại Bệnh viện Đa khoa Đồng Tháp.',
    status: 'Processing',
    createdAt: '2026-03-30',
    updatedAt: '2026-03-31',
    assignedTo: 'editor',
    history: [
      { at: '2026-03-30 14:00', by: 'public', action: 'Submitted' },
      { at: '2026-03-30 15:00', by: 'editor', action: 'Received' },
      { at: '2026-03-31 08:00', by: 'editor', action: 'Processing' },
    ],
  },
  {
    id: 'HS260325003',
    serviceId: 'DV004',
    serviceName: 'Chứng thực bản sao từ bản chính',
    applicantName: 'Lê Thị Thu',
    phone: '0938765432',
    note: 'Cần chứng thực bản sao bằng tốt nghiệp THPT và bằng đại học để nộp hồ sơ xin việc.',
    status: 'Completed',
    createdAt: '2026-03-25',
    updatedAt: '2026-03-25',
    assignedTo: 'le.phuc',
    history: [
      { at: '2026-03-25 09:00', by: 'public', action: 'Submitted' },
      { at: '2026-03-25 09:15', by: 'le.phuc', action: 'Received' },
      { at: '2026-03-25 10:00', by: 'le.phuc', action: 'Completed' },
    ],
  },
  {
    id: 'HS260320004',
    serviceId: 'DV008',
    serviceName: 'Cấp phép xây dựng nhà ở riêng lẻ',
    applicantName: 'Phạm Công Sơn',
    phone: '0977654321',
    note: 'Xin cấp phép xây dựng nhà 1 trệt 1 lầu tại lô đất số 15, đường Lý Thường Kiệt, KP.3.',
    status: 'Processing',
    createdAt: '2026-03-20',
    updatedAt: '2026-03-28',
    assignedTo: 'admin',
    history: [
      { at: '2026-03-20 10:30', by: 'public', action: 'Submitted' },
      { at: '2026-03-21 08:00', by: 'admin', action: 'Received' },
      { at: '2026-03-28 09:00', by: 'admin', action: 'Processing' },
    ],
  },
  {
    id: 'HS260315005',
    serviceId: 'DV003',
    serviceName: 'Đăng ký kết hôn',
    applicantName: 'Võ Thanh Tùng',
    phone: '0965432109',
    note: 'Đăng ký kết hôn với chị Nguyễn Thị Ngọc, đề nghị hẹn ngày làm thủ tục.',
    status: 'Rejected',
    createdAt: '2026-03-15',
    updatedAt: '2026-03-16',
    assignedTo: 'editor',
    history: [
      { at: '2026-03-15 11:00', by: 'public', action: 'Submitted' },
      { at: '2026-03-16 08:30', by: 'editor', action: 'Rejected' },
    ],
  },
]
