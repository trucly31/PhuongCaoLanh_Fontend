// src/api/categoriesApi.js
import { api } from './apiClient.js'

export async function fetchPublicCategories() {
  const res = await api.get('/api/categories?isActive=true')
  const data = await res.json()
  return data.data ?? []
}

export async function fetchCategoriesFlat() {
  const res = await api.get('/api/categories/flat')
  const data = await res.json()
  return data.data ?? []
}

export async function fetchCategoriesTree() {
  const res = await api.get('/api/categories')
  const data = await res.json()
  return data.data ?? []
}

export async function createCategoryApi(dto) {
  const res = await api.post('/api/categories', dto)
  return api.json(res)
}

export async function updateCategoryApi(id, dto) {
  const res = await api.put(`/api/categories/${id}`, dto)
  return api.json(res)
}

export async function deleteCategoryApi(id) {
  const res = await api.delete(`/api/categories/${id}`)
  return api.json(res)
}
