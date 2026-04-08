/**
 * adminDb.js – localStorage-backed mock database for admin panel.
 *
 * On first read each collection is seeded from the corresponding mock file.
 * Subsequent reads come from localStorage so data persists across refreshes.
 */
import { getJSON, setJSON } from './localStorageJson.js'
import { emitAuditLogsChanged } from '../audit/auditEvents.js'
import { initialUsers } from '../mock/users.js'
import { initialCategories } from '../mock/categories.js'
import { initialArticles } from '../mock/articles.js'
import { initialComments } from '../mock/comments.js'
import { initialAdminServices } from '../mock/services.js'
import { initialApplications } from '../mock/applications.js'
import { initialAuditLogs } from '../mock/auditLogs.js'
import { galleryTopics, galleryImages, galleryVideos } from '../../mock/gallery.js'
/** Stable localStorage keys – change the suffix (v1 → v2) to force a re-seed. */
export const KEYS = {
  users: 'admin_db_users_v1',
  categories: 'admin_db_categories_v1',
  articles: 'admin_db_articles_v1',
  comments: 'admin_db_comments_v1',
  services: 'admin_db_services_v1',
  applications: 'admin_db_applications_v1',
  auditLogs: 'admin_db_audit_logs_v1',
  gallery: 'admin_db_gallery_v1', // 
}

/** Return local-time string in "YYYY-MM-DD HH:mm:ss" format. */
function nowString() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/** Read from localStorage or seed from mockData on first call. */
function seed(key, mockData) {
  const stored = getJSON(key)
  if (stored !== null) return stored
  setJSON(key, mockData)
  return mockData
}

// ── Users ───────────────────────────────────────────────────────────────────

export function listUsers() {
  return seed(KEYS.users, initialUsers)
}

export function getUser(id) {
  return listUsers().find((x) => x.id === id) || null
}

export function createUser(payload) {
  const items = listUsers()
  const newId = items.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1
  const item = { ...payload, id: newId }
  setJSON(KEYS.users, [item, ...items])
  return item
}

export function updateUser(id, patch) {
  const items = listUsers()
  const next = items.map((x) => (x.id === id ? { ...x, ...patch } : x))
  setJSON(KEYS.users, next)
  return next.find((x) => x.id === id) || null
}

export function deleteUser(id) {
  setJSON(KEYS.users, listUsers().filter((x) => x.id !== id))
}

// ── Categories ──────────────────────────────────────────────────────────────

export function listCategories() {
  return seed(KEYS.categories, initialCategories)
}

export function getCategory(id) {
  return listCategories().find((x) => x.id === id) || null
}

export function createCategory(payload) {
  const items = listCategories()
  const newId = items.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1
  const item = { ...payload, id: newId, createdAt: nowString().slice(0, 10) }
  setJSON(KEYS.categories, [item, ...items])
  return item
}

export function updateCategory(id, patch) {
  const items = listCategories()
  const next = items.map((x) => (x.id === id ? { ...x, ...patch } : x))
  setJSON(KEYS.categories, next)
  return next.find((x) => x.id === id) || null
}

export function deleteCategory(id) {
  setJSON(KEYS.categories, listCategories().filter((x) => x.id !== id))
}

// ── Articles ────────────────────────────────────────────────────────────────

export function listArticles() {
  return seed(KEYS.articles, initialArticles)
}

export function getArticle(id) {
  return listArticles().find((x) => x.id === id) || null
}

export function createArticle(payload) {
  const items = listArticles()
  const newId = items.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1
  const now = nowString().slice(0, 10)
  const item = { ...payload, id: newId, createdAt: now, updatedAt: now }
  setJSON(KEYS.articles, [item, ...items])
  return item
}

export function updateArticle(id, patch) {
  const items = listArticles()
  const now = nowString().slice(0, 10)
  const next = items.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: now } : x))
  setJSON(KEYS.articles, next)
  return next.find((x) => x.id === id) || null
}

export function deleteArticle(id) {
  setJSON(KEYS.articles, listArticles().filter((x) => x.id !== id))
}

// ── Comments ────────────────────────────────────────────────────────────────

export function listComments() {
  return seed(KEYS.comments, initialComments)
}

export function getComment(id) {
  return listComments().find((x) => x.id === id) || null
}

export function createComment(payload) {
  const items = listComments()
  const newId = items.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1
  const item = { ...payload, id: newId, createdAt: nowString().slice(0, 10) }
  setJSON(KEYS.comments, [item, ...items])
  return item
}

export function updateComment(id, patch) {
  const items = listComments()
  const next = items.map((x) => (x.id === id ? { ...x, ...patch } : x))
  setJSON(KEYS.comments, next)
  return next.find((x) => x.id === id) || null
}

export function deleteComment(id) {
  setJSON(KEYS.comments, listComments().filter((x) => x.id !== id))
}

// ── Services ────────────────────────────────────────────────────────────────
// Services use string IDs (e.g. "DV001") plus an internal _key for tracking.

const seededServices = initialAdminServices.map((s, idx) => ({ ...s, _key: `${s.id}-${idx}` }))

export function listServices() {
  return seed(KEYS.services, seededServices)
}

export function getService(key) {
  return listServices().find((x) => x._key === key) || null
}

export function createService(payload) {
  const items = listServices()
  const now = nowString().slice(0, 10)
  const _key = `${payload.id}-${Math.floor(Math.random() * 1e6)}`
  const item = { ...payload, _key, updatedAt: now }
  setJSON(KEYS.services, [item, ...items])
  return item
}

export function updateService(key, patch) {
  const items = listServices()
  const now = nowString().slice(0, 10)
  const next = items.map((x) => (x._key === key ? { ...x, ...patch, updatedAt: now } : x))
  setJSON(KEYS.services, next)
  return next.find((x) => x._key === key) || null
}

export function deleteService(key) {
  setJSON(KEYS.services, listServices().filter((x) => x._key !== key))
}

// ── Applications ────────────────────────────────────────────────────────────

export function listApplications() {
  return seed(KEYS.applications, initialApplications)
}

export function getApplication(id) {
  return listApplications().find((x) => x.id === id) || null
}

export function updateApplication(id, patch) {
  const items = listApplications()
  const now = nowString().slice(0, 10)
  const next = items.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: now } : x))
  setJSON(KEYS.applications, next)
  return next.find((x) => x.id === id) || null
}

// ── Audit Logs ──────────────────────────────────────────────────────────────

export function listAuditLogs() {
  return seed(KEYS.auditLogs, initialAuditLogs)
    .slice()
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
}

/**
 * Append a new audit log entry.
 * @param {{ actor:string, action:string, entityType?:string, entityId?:string|number, summary?:string, meta?:object }} params
 */
export function appendAuditLog({ actor, action, entityType = '', entityId = '', summary = '', meta = {} }) {
  const items = seed(KEYS.auditLogs, initialAuditLogs)
  const maxId = items.reduce((m, x) => Math.max(m, x.id || 0), 0)
  const entry = {
    id: maxId + 1,
    at: nowString(),
    actor: actor || 'unknown',
    action,
    entityType,
    entityId: String(entityId),
    summary,
    meta,
  }
  setJSON(KEYS.auditLogs, [entry, ...items])
  emitAuditLogsChanged()
  return entry
}
const seededGallery = {
  topics: galleryTopics,
  images: galleryImages,
  videos: galleryVideos,
}
export function getGallery() {
  return seed(KEYS.gallery, seededGallery)
}

export function listGalleryTopics() {
  return getGallery().topics || []
}
// --- TOPICS CRUD (with migrate images when topicId changes) ---

export function createGalleryTopic(payload) {
  const g = getGallery()
  const items = g.topics || []

  // id is required and must be unique
  const id = String(payload.id || '').trim()
  if (!id) throw new Error('topic.id is required')

  if (items.some((t) => String(t.id) === id)) {
    throw new Error('topic.id already exists')
  }

  const item = { id, name: String(payload.name || '').trim() || id }
  setJSON(KEYS.gallery, { ...g, topics: [item, ...items] })
  return item
}

export function updateGalleryTopic(topicId, patch) {
  const g = getGallery()
  const items = g.topics || []
  const images = g.images || []

  const oldId = String(topicId)
  const nextIdRaw = patch.id == null ? oldId : String(patch.id).trim()
  const nextId = nextIdRaw || oldId

  // if changing id, must not collide
  if (nextId !== oldId && items.some((t) => String(t.id) === nextId)) {
    throw new Error('topic.id already exists')
  }

  const nextTopics = items.map((t) =>
    String(t.id) === oldId
      ? { ...t, ...patch, id: nextId, name: String((patch.name ?? t.name) || '').trim() || nextId }
      : t,
  )

  // migrate images when id changed
  const nextImages =
    nextId !== oldId ? images.map((img) => (String(img.topicId) === oldId ? { ...img, topicId: nextId } : img)) : images

  setJSON(KEYS.gallery, { ...g, topics: nextTopics, images: nextImages })
  return nextTopics.find((t) => String(t.id) === nextId) || null
}

/**
 * Delete topic with strategy:
 * - mode: 'move' -> move images to targetTopicId
 * - mode: 'delete' -> delete all images under that topic
 */
export function deleteGalleryTopic(topicId, { mode, targetTopicId } = { mode: 'move', targetTopicId: '' }) {
  const g = getGallery()
  const oldId = String(topicId)
  const topics = g.topics || []
  const images = g.images || []

  const nextTopics = topics.filter((t) => String(t.id) !== oldId)

  let nextImages = images
  if (mode === 'delete') {
    nextImages = images.filter((img) => String(img.topicId) !== oldId)
  } else {
    const toId = String(targetTopicId || '').trim()
    if (!toId) throw new Error('targetTopicId is required for move mode')
    if (!nextTopics.some((t) => String(t.id) === toId)) throw new Error('targetTopicId does not exist')
    nextImages = images.map((img) => (String(img.topicId) === oldId ? { ...img, topicId: toId } : img))
  }

  setJSON(KEYS.gallery, { ...g, topics: nextTopics, images: nextImages })
}
export function listGalleryImages() {
  return getGallery().images || []
}

export function listGalleryVideos() {
  return getGallery().videos || []
}

export function createGalleryImage(payload) {
  const g = getGallery()
  const items = g.images || []
  const newId = items.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1
  const item = { ...payload, id: newId }
  setJSON(KEYS.gallery, { ...g, images: [item, ...items] })
  return item
}

export function updateGalleryImage(id, patch) {
  const g = getGallery()
  const items = g.images || []
  const next = items.map((x) => (x.id === id ? { ...x, ...patch } : x))
  setJSON(KEYS.gallery, { ...g, images: next })
  return next.find((x) => x.id === id) || null
}

export function deleteGalleryImage(id) {
  const g = getGallery()
  setJSON(KEYS.gallery, { ...g, images: (g.images || []).filter((x) => x.id !== id) })
}

export function createGalleryVideo(payload) {
  const g = getGallery()
  const items = g.videos || []
  const id = payload.id || `v-${Math.floor(Math.random() * 1e6)}`
  const item = { ...payload, id }
  setJSON(KEYS.gallery, { ...g, videos: [item, ...items] })
  return item
}

export function updateGalleryVideo(id, patch) {
  const g = getGallery()
  const items = g.videos || []
  const next = items.map((x) => (x.id === id ? { ...x, ...patch } : x))
  setJSON(KEYS.gallery, { ...g, videos: next })
  return next.find((x) => x.id === id) || null
}

export function deleteGalleryVideo(id) {
  const g = getGallery()
  setJSON(KEYS.gallery, { ...g, videos: (g.videos || []).filter((x) => x.id !== id) })
}