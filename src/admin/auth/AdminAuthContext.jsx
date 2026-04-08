/**
 * AdminAuthContext.jsx — Xác thực admin qua API thật (JWT)
 *
 * Lưu { accessToken, refreshToken, user } trong localStorage.
 * apiClient.js tự động refresh token khi cần.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { loginApi, logoutApi, getMeApi } from '../../api/authApi.js'

const AdminAuthContext = createContext(null)
const LS_AUTH = 'admin_auth_v1'

function loadStored() {
  try { return JSON.parse(localStorage.getItem(LS_AUTH)) ?? null }
  catch { return null }
}

export function AdminAuthProvider({ children }) {
  const [authData, setAuthData] = useState(loadStored)

  // Đồng bộ khi tab khác logout
  useEffect(() => {
    const handler = (e) => {
      if (e.key === LS_AUTH) setAuthData(loadStored())
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])

  // Verify token còn hợp lệ khi load trang
  useEffect(() => {
    if (authData?.accessToken) {
      getMeApi().then(user => {
        if (!user) {
          // Token hết hạn và refresh cũng thất bại → clear
          localStorage.removeItem(LS_AUTH)
          setAuthData(null)
        }
      })
    }
  }, []) // chỉ chạy 1 lần khi mount

  const login = useCallback(async ({ username, password }) => {
    const result = await loginApi({ username, password })
    if (result.ok) {
      setAuthData(loadStored()) // đọc lại từ LS sau khi loginApi đã lưu
    }
    return result
  }, [])

  const logout = useCallback(async () => {
    await logoutApi()
    setAuthData(null)
  }, [])

  const value = useMemo(() => ({
    user:     authData?.user ?? null,
    isAuthed: !!authData?.user,
    login,
    logout,
    hasRole: (roles) => {
      if (!authData?.user) return false
      if (!roles || roles.length === 0) return true
      const userRoles = authData.user.roles ?? [authData.user.role]
      return userRoles.some(r => roles.includes(r))
    },
  }), [authData, login, logout])

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return ctx
}
