// src/api/feedbackApi.js
import { api } from './apiClient.js'

/** Public: gửi phản ánh/kiến nghị */
export async function sendFeedbackApi({ senderName, senderEmail, senderPhone, subject, content, type = 'Feedback' }) {
  const res = await api.post('/api/feedback', { senderName, senderEmail, senderPhone, subject, content, type })
  return api.json(res)
}

/** Admin: danh sách */
export async function fetchFeedbacksApi({ page = 1, pageSize = 10, status, type, search } = {}) {
  const p = new URLSearchParams({ pageNumber: page, pageSize })
  if (status !== undefined && status !== '') p.set('status', status)
  if (type   !== undefined && type   !== '') p.set('type', type)
  if (search) p.set('search', search)
  const res = await api.get(`/api/feedback?${p}`)
  return api.json(res)
}

/** Admin: trả lời phản ánh */
export async function replyFeedbackApi(id, reply) {
  const res = await api.post(`/api/feedback/${id}/reply`, { reply })
  return api.json(res)
}

/** Admin: cập nhật trạng thái */
export async function updateFeedbackStatusApi(id, status) {
  const res = await api.patch(`/api/feedback/${id}/status?status=${status}`)
  return api.json(res)
}
