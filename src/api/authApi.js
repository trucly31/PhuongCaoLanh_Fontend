// src/api/authApi.js
import { api, clearAuth } from './apiClient.js'

const LS_AUTH = 'admin_auth_v1'

function saveTokens(data) {
  localStorage.setItem(LS_AUTH, JSON.stringify({
    accessToken:  data.accessToken,
    refreshToken: data.refreshToken,
    user: {
      id:       data.user.id,
      username: data.user.username,
      fullName: data.user.fullName,
      email:    data.user.email,
      avatarUrl:data.user.avatarUrl,
      roles:    data.user.roles,
      role:     data.user.roles?.[0] ?? '',  // compat với AdminSidebar
    },
  }))
}

export async function loginApi({ username, password }) {
  try {
    const res = await api.post('/api/auth/login', { username, password })
    const result = await api.safeJson(res)
    if (!result.ok) return { ok: false, message: result.message }
    saveTokens(result.data)
    return { ok: true, user: result.data.user }
  } catch (err) {
    return { ok: false, message: err.message }
  }
}

export async function logoutApi() {
  try { await api.post('/api/auth/logout') } catch { /* ignore */ }
  clearAuth()
}

export async function getMeApi() {
  try {
    const res = await api.get('/api/auth/me')
    return api.json(res)
  } catch { return null }
}

export async function changePasswordApi({ currentPassword, newPassword }) {
  const res = await api.post('/api/auth/change-password', { currentPassword, newPassword })
  return api.safeJson(res)
}
