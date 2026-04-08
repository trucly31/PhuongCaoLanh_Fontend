// src/api/articlesApi.js
import { api } from './apiClient.js'

function buildQuery(params) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  })
  return p.toString()
}

// ── Public ────────────────────────────────────────────────────────────────────

/** Bài viết đã xuất bản (trang public) */
export async function fetchPublicArticles({ page = 1, pageSize = 9, categoryId, search } = {}) {
  const q = buildQuery({ pageNumber: page, pageSize, categoryId, search })
  const res = await api.get(`/api/articles?${q}`)
  const data = await res.json()
  const items = (data.data?.items ?? []).map(normalizePublic)
  return { items, totalCount: data.data?.totalCount ?? 0 }
}

/** Bài viết nổi bật (IsFeatured) */
export async function fetchFeaturedArticles(limit = 4) {
  const res = await api.get(`/api/articles/featured?limit=${limit}`)
  const data = await res.json()
  return (data.data ?? []).map(normalizePublic)
}

/** Tin hot (IsHot, sort by ViewCount) */
export async function fetchHotArticles(limit = 6) {
  const res = await api.get(`/api/articles/hot?limit=${limit}`)
  const data = await res.json()
  return (data.data ?? []).map(normalizePublic)
}

/** Chi tiết bài viết theo slug */
export async function fetchArticleBySlug(slug) {
  const res = await api.get(`/api/articles/${encodeURIComponent(slug)}`)
  if (!res.ok) return null
  const data = await res.json()
  return data.success ? normalizePublic(data.data) : null
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export async function fetchAdminArticles({ page = 1, pageSize = 10, search, categoryId, status } = {}) {
  const q = buildQuery({ pageNumber: page, pageSize, search, categoryId, status })
  const res = await api.get(`/api/articles/admin?${q}`)
  return api.json(res)
}

export async function createArticleApi(dto) {
  const res = await api.post('/api/articles', dto)
  return api.json(res)
}

export async function updateArticleApi(id, dto) {
  const res = await api.put(`/api/articles/${id}`, dto)
  return api.json(res)
}

export async function publishArticleApi(id, publish = true) {
  const res = await api.patch(`/api/articles/${id}/publish?publish=${publish}`)
  return api.json(res)
}

export async function deleteArticleApi(id) {
  const res = await api.delete(`/api/articles/${id}`)
  return api.json(res)
}

// ── Normalizer ────────────────────────────────────────────────────────────────

/** Chuẩn hóa field backend → frontend */
function normalizePublic(a) {
  return {
    ...a,
    imageUrl: a.thumbnailUrl || `https://picsum.photos/seed/cl-${a.id}/1200/700`,
    featured: a.isFeatured,
  }
}
