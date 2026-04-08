// src/api/commentsApi.js
import { api } from './apiClient.js'

export async function fetchCommentsByArticle(articleId) {
  const res = await api.get(`/api/comments/article/${articleId}`)
  const data = await res.json()
  return data.data ?? []
}

export async function postCommentApi({ articleId, content, guestName, guestEmail, parentId }) {
  const res = await api.post('/api/comments', { articleId, content, guestName, guestEmail, parentId })
  return api.json(res)
}

export async function fetchAdminComments({ page = 1, pageSize = 10, status, search } = {}) {
  const p = new URLSearchParams({ pageNumber: page, pageSize })
  if (status !== undefined && status !== '') p.set('status', status)
  if (search) p.set('search', search)
  const res = await api.get(`/api/comments?${p}`)
  return api.json(res)
}

export async function updateCommentStatusApi(id, status) {
  // status: 'Approved' | 'Rejected'
  const res = await api.patch(`/api/comments/${id}/status?status=${status}`)
  return api.json(res)
}

export async function deleteCommentApi(id) {
  const res = await api.delete(`/api/comments/${id}`)
  return api.json(res)
}

// ── src/api/usersApi.js ───────────────────────────────────────────────────────
