export const auditActions = [
  'LOGIN', 'LOGOUT',
  'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
  'CREATE_CATEGORY', 'UPDATE_CATEGORY', 'DELETE_CATEGORY',
  'CREATE_ARTICLE', 'UPDATE_ARTICLE', 'PUBLISH_ARTICLE', 'UNPUBLISH_ARTICLE', 'DELETE_ARTICLE',
  'APPROVE_COMMENT', 'HIDE_COMMENT', 'DELETE_COMMENT',
  'CREATE_SERVICE', 'UPDATE_SERVICE', 'DELETE_SERVICE',
  'UPDATE_APPLICATION_STATUS', 'CREATE_APPLICATION',
]

export function actionLabel(a) {
  const map = {
    LOGIN:                    'Đăng nhập',
    LOGOUT:                   'Đăng xuất',
    CREATE_USER:              'Tạo tài khoản',
    UPDATE_USER:              'Sửa tài khoản',
    DELETE_USER:              'Xoá tài khoản',
    CREATE_CATEGORY:          'Tạo danh mục',
    UPDATE_CATEGORY:          'Sửa danh mục',
    DELETE_CATEGORY:          'Xoá danh mục',
    CREATE_ARTICLE:           'Tạo bài viết',
    UPDATE_ARTICLE:           'Sửa bài viết',
    PUBLISH_ARTICLE:          'Xuất bản bài',
    UNPUBLISH_ARTICLE:        'Gỡ xuất bản',
    DELETE_ARTICLE:           'Xoá bài viết',
    APPROVE_COMMENT:          'Duyệt bình luận',
    HIDE_COMMENT:             'Ẩn bình luận',
    DELETE_COMMENT:           'Xoá bình luận',
    CREATE_SERVICE:           'Tạo thủ tục',
    UPDATE_SERVICE:           'Sửa thủ tục',
    DELETE_SERVICE:           'Xoá thủ tục',
    UPDATE_APPLICATION_STATUS:'Cập nhật hồ sơ',
    CREATE_APPLICATION:       'Nộp hồ sơ',
  }
  return map[a] || a
}

export function actionTone(a) {
  if (a === 'LOGIN')  return 'primary'
  if (a === 'LOGOUT') return 'secondary'
  if (a.startsWith('CREATE_'))       return 'success'
  if (a.startsWith('UPDATE_'))       return 'warning'
  if (a.startsWith('DELETE_'))       return 'danger'
  if (a === 'PUBLISH_ARTICLE')       return 'success'
  if (a === 'UNPUBLISH_ARTICLE')     return 'secondary'
  if (a === 'APPROVE_COMMENT')       return 'success'
  if (a === 'HIDE_COMMENT')          return 'warning'
  return 'light'
}

export const initialAuditLogs = [
  {
    id: 9001,
    at: '2026-04-01 08:05:12',
    actor: 'Nguyễn Văn Minh',
    action: 'LOGIN',
    entityType: 'Auth',
    entityId: '',
    summary: 'Quản trị viên đăng nhập hệ thống.',
    meta: {},
  },
  {
    id: 9002,
    at: '2026-04-01 08:30:45',
    actor: 'Nguyễn Văn Minh',
    action: 'PUBLISH_ARTICLE',
    entityType: 'Article',
    entityId: '1002',
    summary: 'Xuất bản bài viết: "Thông báo lịch tiếp công dân tháng 4/2026".',
    meta: { articleId: 1002 },
  },
  {
    id: 9003,
    at: '2026-03-31 14:22:00',
    actor: 'Lê Hoàng Phúc',
    action: 'UPDATE_APPLICATION_STATUS',
    entityType: 'Application',
    entityId: 'HS260330002',
    summary: 'Cập nhật hồ sơ HS260330002 (Khai sinh): Received → Processing.',
    meta: { from: 'Received', to: 'Processing' },
  },
  {
    id: 9004,
    at: '2026-03-30 09:50:20',
    actor: 'Trần Thị Lan',
    action: 'APPROVE_COMMENT',
    entityType: 'Comment',
    entityId: '5001',
    summary: 'Duyệt bình luận #5001 của Nguyễn Thị Hoàng Oanh.',
    meta: { articleId: 1001 },
  },
  {
    id: 9005,
    at: '2026-03-30 09:55:10',
    actor: 'Trần Thị Lan',
    action: 'HIDE_COMMENT',
    entityType: 'Comment',
    entityId: '5005',
    summary: 'Ẩn bình luận #5005 do vi phạm nội dung (spam).',
    meta: { articleId: 1001 },
  },
  {
    id: 9006,
    at: '2026-03-28 16:00:00',
    actor: 'Nguyễn Văn Minh',
    action: 'CREATE_ARTICLE',
    entityType: 'Article',
    entityId: '1004',
    summary: 'Tạo bài viết mới: "Hướng dẫn nộp hồ sơ trực tuyến mức độ 4".',
    meta: {},
  },
  {
    id: 9007,
    at: '2026-03-25 10:05:00',
    actor: 'Lê Hoàng Phúc',
    action: 'UPDATE_APPLICATION_STATUS',
    entityType: 'Application',
    entityId: 'HS260325003',
    summary: 'Hoàn thành hồ sơ HS260325003 (Chứng thực bản sao) của Lê Thị Thu.',
    meta: { from: 'Received', to: 'Completed' },
  },
  {
    id: 9008,
    at: '2026-03-20 08:00:00',
    actor: 'Nguyễn Văn Minh',
    action: 'UPDATE_SERVICE',
    entityType: 'AdministrativeService',
    entityId: 'DV008',
    summary: 'Cập nhật thông tin thủ tục DV008: Cấp phép xây dựng nhà ở riêng lẻ.',
    meta: {},
  },
]
