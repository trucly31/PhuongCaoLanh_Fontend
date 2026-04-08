/**
 * apiClient.js — HTTP client trung tâm cho toàn bộ frontend
 *
 * Tính năng:
 *  - Tự động đính kèm JWT Bearer token
 *  - Tự động refresh token khi nhận 401 (queue requests chờ)
 *  - Redirect về /admin/login khi refresh thất bại
 *  - Hỗ trợ JSON và multipart/form-data (file upload)
 */
import { API_BASE } from '../config.js'

const LS_AUTH = 'admin_auth_v1'

// ── Token helpers ─────────────────────────────────────────────────────────────

function getAuth() {
  try { return JSON.parse(localStorage.getItem(LS_AUTH)) ?? {} }
  catch { return {} }
}

function saveAuth(data) {
  localStorage.setItem(LS_AUTH, JSON.stringify(data))
}

export function clearAuth() {
  localStorage.removeItem(LS_AUTH)
}

export function getAccessToken() {
  return getAuth().accessToken ?? null
}

// ── Refresh token queue ───────────────────────────────────────────────────────

let isRefreshing = false
let waitQueue = []  // [{ resolve, reject }]

function drainQueue(err, token) {
  waitQueue.forEach(cb => err ? cb.reject(err) : cb.resolve(token))
  waitQueue = []
}

// ── Core request ──────────────────────────────────────────────────────────────

/**
 * Gọi API với auto-retry khi 401.
 * @param {string} path - đường dẫn, VD: '/api/articles'
 * @param {RequestInit & { body?: any }} options
 */
export async function apiRequest(path, options = {}) {
  const { body, headers: extraHeaders, ...rest } = options
  const auth = getAuth()

  const headers = {
    ...(!(body instanceof FormData) && { 'Content-Type': 'application/json' }),
    ...(auth.accessToken && { Authorization: `Bearer ${auth.accessToken}` }),
    ...extraHeaders,
  }

  const fetchOpts = {
    ...rest,
    headers,
    ...(body !== undefined
      ? { body: body instanceof FormData ? body : JSON.stringify(body) }
      : {}),
  }

  let res = await fetch(`${API_BASE}${path}`, fetchOpts)

  // 401 → thử refresh token
  if (res.status === 401 && auth.refreshToken) {
    if (isRefreshing) {
      const newToken = await new Promise((resolve, reject) =>
        waitQueue.push({ resolve, reject }))
      headers.Authorization = `Bearer ${newToken}`
      return fetch(`${API_BASE}${path}`, { ...fetchOpts, headers })
    }

    isRefreshing = true
    try {
      const rr = await fetch(`${API_BASE}/api/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: auth.refreshToken }),
      })

      if (!rr.ok) throw new Error('Refresh thất bại')

      const rd = await rr.json()
      const newAccess  = rd.data.accessToken
      const newRefresh = rd.data.refreshToken

      saveAuth({ ...auth, accessToken: newAccess, refreshToken: newRefresh })
      drainQueue(null, newAccess)

      headers.Authorization = `Bearer ${newAccess}`
      res = await fetch(`${API_BASE}${path}`, { ...fetchOpts, headers })
    } catch (err) {
      drainQueue(err, null)
      clearAuth()
      window.location.href = '/admin/login'
      return // unreachable
    } finally {
      isRefreshing = false
    }
  }

  return res
}

// ── Shorthand helpers ─────────────────────────────────────────────────────────

export const api = {
  get:    (path, opts)       => apiRequest(path, { method: 'GET', ...opts }),
  post:   (path, body, opts) => apiRequest(path, { method: 'POST',   body, ...opts }),
  put:    (path, body, opts) => apiRequest(path, { method: 'PUT',    body, ...opts }),
  patch:  (path, body, opts) => apiRequest(path, { method: 'PATCH',  body, ...opts }),
  delete: (path, opts)       => apiRequest(path, { method: 'DELETE', ...opts }),

  /** Parse JSON và throw nếu success = false */
  async json(res) {
    const data = await res.json()
    if (!data.success) throw new Error(data.message ?? 'Lỗi không xác định')
    return data.data
  },

  /** Parse JSON an toàn — không throw, trả về { ok, data, message } */
  async safeJson(res) {
    try {
      const data = await res.json()
      return { ok: data.success, data: data.data, message: data.message }
    } catch {
      return { ok: false, data: null, message: `HTTP ${res.status}` }
    }
  },
}
