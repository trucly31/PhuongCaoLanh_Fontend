// src/api/dashboardApi.js
import { api } from './apiClient.js'

export async function fetchDashboardStats() {
  const res = await api.get('/api/dashboard/stats')
  return api.json(res)
}

export async function fetchArticlesByMonth() {
  const res = await api.get('/api/dashboard/articles-by-month')
  return api.json(res)
}

export async function fetchApplicationsByStatus() {
  const res = await api.get('/api/dashboard/applications-by-status')
  return api.json(res)
}

export async function fetchTopArticles(limit = 10) {
  const res = await api.get(`/api/dashboard/top-articles?limit=${limit}`)
  return api.json(res)
}

export async function fetchAuditLogs({ page = 1, pageSize = 20, search } = {}) {
  const p = new URLSearchParams({ pageNumber: page, pageSize })
  if (search) p.set('search', search)
  const res = await api.get(`/api/dashboard/audit-logs?${p}`)
  return api.json(res)
}
