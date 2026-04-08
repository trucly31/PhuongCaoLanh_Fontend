// src/api/usersApi.js
import { api, apiRequest } from './apiClient.js'

function q(params) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  })
  return p.toString()
}

export async function fetchUsersApi({ page = 1, pageSize = 10, search, isActive, roleId } = {}) {
  const res = await api.get(`/api/users?${q({ pageNumber: page, pageSize, search, isActive, roleId })}`)
  return api.json(res)
}

export async function createUserApi(dto) {
  const res = await api.post('/api/users', dto)
  return api.json(res)
}

export async function updateUserApi(id, dto) {
  const res = await api.put(`/api/users/${id}`, dto)
  return api.json(res)
}

export async function deleteUserApi(id) {
  const res = await api.delete(`/api/users/${id}`)
  return api.json(res)
}

export async function uploadAvatarApi(file) {
  const form = new FormData()
  form.append('file', file)
  const res = await apiRequest('/api/users/avatar', { method: 'POST', body: form })
  return api.json(res)
}
