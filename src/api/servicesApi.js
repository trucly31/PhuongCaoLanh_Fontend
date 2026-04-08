// src/api/servicesApi.js
import { api } from './apiClient.js'

function q(params) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  })
  return p.toString()
}

// Public
export async function fetchPublicServices({ page = 1, pageSize = 50, search } = {}) {
  const res = await api.get(`/api/services?${q({ pageNumber: page, pageSize, search })}`)
  const data = await res.json()
  return data.data?.items ?? []
}

// Admin
export async function fetchAdminServices({ page = 1, pageSize = 20, search } = {}) {
  const res = await api.get(`/api/services?${q({ pageNumber: page, pageSize, search })}`)
  return api.json(res)
}

export async function createServiceApi(dto) {
  const res = await api.post('/api/services', dto)
  return api.json(res)
}

export async function updateServiceApi(id, dto) {
  const res = await api.put(`/api/services/${id}`, dto)
  return api.json(res)
}

export async function deleteServiceApi(id) {
  const res = await api.delete(`/api/services/${id}`)
  return api.json(res)
}
