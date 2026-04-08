// src/api/mediaApi.js
import { api, apiRequest } from './apiClient.js'
import { API_BASE as BASE } from '../config.js'

function q(params) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  })
  return p.toString()
}

export async function fetchMedia({ page = 1, pageSize = 20, mediaType, album, search } = {}) {
  const res = await api.get(`/api/media?${q({ pageNumber: page, pageSize, mediaType, album, search })}`)
  return api.json(res)
}

export async function fetchAlbums() {
  const res = await api.get('/api/media/albums')
  return api.json(res)
}

export async function uploadMediaApi({ file, title, description, album, articleId }) {
  const form = new FormData()
  form.append('file', file)
  if (title)       form.append('title', title)
  if (description) form.append('description', description)
  if (album)       form.append('album', album)
  if (articleId)   form.append('articleId', String(articleId))

  const res = await apiRequest('/api/media/upload', {
    method: 'POST',
    body: form,
    // FormData => không set Content-Type, browser tự set multipart boundary
  })
  return api.json(res)
}

export async function updateMediaApi(id, dto) {
  const res = await api.put(`/api/media/${id}`, dto)
  return api.json(res)
}

export async function deleteMediaApi(id) {
  const res = await api.delete(`/api/media/${id}`)
  return api.json(res)
}

/** Chuyển relative URL /uploads/... thành full URL */
export function mediaUrl(fileUrl) {
  if (!fileUrl) return ''
  if (fileUrl.startsWith('http')) return fileUrl
  return `${BASE}${fileUrl}`
}
