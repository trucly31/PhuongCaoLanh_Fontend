// src/api/applicationsApi.js
import { api } from './apiClient.js'

function q(params) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v)
  })
  return p.toString()
}

/**
 * Public: Nộp hồ sơ trực tuyến
 * Backend yêu cầu: applicantName, applicantEmail, applicantPhone, notes, serviceId
 */
export async function submitApplicationApi({ fullName, phone, email, serviceId, note }) {
  const res = await api.post('/api/applications', {
    applicantName:  fullName,
    applicantEmail: email || `${phone}@noreply.local`,
    applicantPhone: phone,
    notes:          note,
    serviceId:      Number(serviceId),
  })
  return api.json(res) // { id, trackingCode, status, ... }
}

/**
 * Public: Tra cứu hồ sơ
 * Backend: POST /api/applications/track { trackingCode, applicantEmail }
 */
export async function trackApplicationApi({ trackingCode, applicantEmail }) {
  const res = await api.post('/api/applications/track', { trackingCode, applicantEmail })
  if (!res.ok) return null
  const data = await res.json()
  return data.success ? data.data : null
}

// Admin
export async function fetchAdminApplications({ page = 1, pageSize = 10, status, serviceId, search } = {}) {
  const res = await api.get(`/api/applications?${q({ pageNumber: page, pageSize, status, serviceId, search })}`)
  return api.json(res)
}

export async function updateApplicationStatusApi(id, { status, adminNote }) {
  const res = await api.patch(`/api/applications/${id}/status`, { status, adminNote })
  return api.json(res)
}
