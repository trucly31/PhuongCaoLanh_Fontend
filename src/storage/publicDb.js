/**
 * publicDb.js — Lớp dữ liệu public (gọi API thật khi có, fallback mock khi offline)
 *
 * Tất cả hàm là async — pages phải dùng useEffect + useState.
 */
import { fetchPublicArticles, fetchFeaturedArticles, fetchArticleBySlug } from '../api/articlesApi.js'
import { fetchPublicCategories }      from '../api/categoriesApi.js'
import { fetchPublicServices }        from '../api/servicesApi.js'
import { submitApplicationApi, trackApplicationApi } from '../api/applicationsApi.js'
import { fetchMedia, fetchAlbums }    from '../api/mediaApi.js'
import { sendFeedbackApi }            from '../api/feedbackApi.js'

// ── Articles ──────────────────────────────────────────────────────────────────

export async function listPublicArticles(opts) {
  try {
    return await fetchPublicArticles(opts)
  } catch {
    return { items: [], totalCount: 0 }
  }
}

export async function listPublicFeatured(limit = 4) {
  try {
    return await fetchFeaturedArticles(limit)
  } catch {
    return []
  }
}

export async function getPublicArticleBySlug(slug) {
  try {
    return await fetchArticleBySlug(slug)
  } catch {
    return null
  }
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function listPublicCategories() {
  try {
    return await fetchPublicCategories()
  } catch {
    return []
  }
}

// ── Services ──────────────────────────────────────────────────────────────────

export async function listPublicServices() {
  try {
    return await fetchPublicServices({ pageSize: 50 })
  } catch {
    return []
  }
}

// ── Applications ──────────────────────────────────────────────────────────────

/**
 * Nộp hồ sơ trực tuyến
 * @returns { trackingCode, status, ... } hoặc throw
 */
export async function createPublicApplication(form) {
  return submitApplicationApi(form)
}

/**
 * Tra cứu trạng thái hồ sơ
 * @param {string} trackingCode
 * @param {string} applicantEmail
 */
export async function getPublicApplicationStatus(trackingCode, applicantEmail) {
  if (!trackingCode?.trim()) return null
  return trackApplicationApi({ trackingCode: trackingCode.trim().toUpperCase(), applicantEmail })
}

// ── Gallery ───────────────────────────────────────────────────────────────────

export async function listPublicGalleryImages({ album, page = 1, pageSize = 30 } = {}) {
  try {
    const data = await fetchMedia({ page, pageSize, album, mediaType: 0 }) // 0 = Image
    return data.items ?? []
  } catch {
    return []
  }
}

export async function listPublicGalleryAlbums() {
  try {
    return await fetchAlbums()
  } catch {
    return []
  }
}

// ── Feedback ──────────────────────────────────────────────────────────────────

export async function sendPublicFeedback(form) {
  return sendFeedbackApi(form)
}
