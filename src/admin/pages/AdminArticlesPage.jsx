import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'
import { slugify } from '../../utils/slugify.js'
import RichTextEditor from '../components/RichTextEditor.jsx'
import { fetchAdminArticles, createArticleApi, updateArticleApi, publishArticleApi, deleteArticleApi } from '../../api/articlesApi.js'
import { fetchCategoriesFlat } from '../../api/categoriesApi.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function validate(d, existing, isEdit) {
  const e = {}
  if (!d.title.trim()) e.title = 'Bắt buộc'
  if (!d.slug.trim()) e.slug = 'Bắt buộc'
  if (!d.categoryId) e.categoryId = 'Bắt buộc'
  if (!d.summary.trim()) e.summary = 'Bắt buộc'
  if (!d.content.trim()) e.content = 'Bắt buộc'

  const slugLower = d.slug.trim().toLowerCase()
  const dup = existing.some((a) => {
    if (isEdit && a.id === d.id) return false
    return String(a.slug || '').toLowerCase() === slugLower
  })
  if (dup) e.slug = 'Slug đã tồn tại'

  return e
}

export default function AdminArticlesPage() {
  const { user, hasRole } = useAdminAuth()
  const canEdit = hasRole(['Admin', 'Editor'])

  const [items, setItems] = useState([])
  const [totalCount, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])

  // filters
  const [q, setQ] = useState('')
  const [catId, setCatId] = useState('all')
  const [status, setStatus] = useState('all') // all | Draft | Published

  // pagination
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)

  // modal state
  const [editing, setEditing] = useState(null) // null | { mode: 'create'|'edit', id? }
  const [draft, setDraft] = useState({
    id: null,
    title: '',
    slug: '',
    categoryId: '',
    status: 'Draft',
    featured: false,
    summary: '',
    content: '',
    coverUrl: '',
  })
  const [errors, setErrors] = useState({})

  // Load categories + articles on mount
  useEffect(() => {
    fetchCategoriesFlat().then(setCategories)
  }, [])

  const loadArticles = () => {
    setLoading(true)
    fetchAdminArticles({
      page,
      pageSize,
      search: q.trim() || undefined,
      categoryId: catId !== 'all' ? catId : undefined,
      status: status !== 'all' ? status : undefined,
    }).then(data => {
      setItems(data.items ?? [])
      setTotal(data.totalCount ?? 0)
    }).catch(err => alert('Lỗi tải bài viết: ' + err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadArticles() }, [page, pageSize, q, catId, status])

  const activeCategories = useMemo(() => {
    // prefer active categories only; fallback to all if none are active
    const act = categories.filter((c) => c && c.isActive !== false)
    return act.length ? act : categories
  }, [categories])

  const filteredAll = useMemo(() => {
    const q2 = q.trim().toLowerCase()

    return items
      .filter((a) => (catId === 'all' ? true : String(a.categoryId) === String(catId)))
      .filter((a) => (status === 'all' ? true : a.status === status))
      .filter((a) => {
        if (!q2) return true
        const catName = activeCategories.find((c) => c.id === a.categoryId)?.name || ''
        return (a.title + ' ' + a.slug + ' ' + a.summary + ' ' + catName).toLowerCase().includes(q2)
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }, [items, q, catId, status, activeCategories])

  // reset page on filter changes
  useEffect(() => {
    setPage(1)
  }, [q, catId, status, pageSize])

  const pageCount = useMemo(
    () => Math.max(1, Math.ceil(filteredAll.length / pageSize)),
    [filteredAll.length, pageSize],
  )

  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredAll.slice(start, start + pageSize)
  }, [filteredAll, page, pageSize])

  const showingText = useMemo(() => {
    if (filteredAll.length === 0) return '0 / 0'
    const start = (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, filteredAll.length)
    return `${start}–${end} / ${filteredAll.length}`
  }, [filteredAll.length, page, pageSize])

  const openCreate = () => {
    setEditing({ mode: 'create' })
    setDraft({
      id: null,
      title: '',
      slug: '',
      categoryId: '',
      status: 'Draft',
      featured: false,
      summary: '',
      content: '',
      coverUrl: '',
    })
    setErrors({})
  }

  const openEdit = (a) => {
    setEditing({ mode: 'edit', id: a.id })
    setDraft({
      id: a.id,
      title: a.title,
      slug: a.slug,
      categoryId: a.categoryId,
      status: a.status,
      featured: !!a.featured,
      summary: a.summary || '',
      content: a.content || '',
      coverUrl: a.coverUrl || '',
    })
    setErrors({})
  }

  const closeModal = () => {
    setEditing(null)
    setErrors({})
  }

  const autoSlug = () => {
    setDraft((p) => ({
      ...p,
      slug: slugify(p.title) + (editing?.mode === 'edit' && p.id ? `-${p.id}` : ''),
    }))
  }

  const onSave = async () => {
    if (!canEdit) return
    const isEdit = editing?.mode === 'edit'
    const v = validate(draft, items, isEdit)
    setErrors(v)
    if (Object.keys(v).length) return

    try {
      const dto = {
        title: draft.title,
        slug: draft.slug || slugify(draft.title),
        summary: draft.summary,
        content: draft.content,
        thumbnailUrl: draft.coverUrl,
        categoryId: Number(draft.categoryId),
        isFeatured: !!draft.featured,
        isHot: !!draft.isHot,
        status: draft.status,
      }
      if (isEdit) {
        await updateArticleApi(draft.id, dto)
      } else {
        await createArticleApi(dto)
      }
      loadArticles()
      closeModal()
    } catch (err) {
      alert('Lỗi lưu bài viết: ' + err.message)
    }
  }

  const onDelete = async (a) => {
    if (!canEdit) return
    if (!confirm(`Xóa bài viết "${a.title}"?`)) return
    try {
      await deleteArticleApi(a.id)
      loadArticles()
    } catch (err) { alert('Lỗi xoá: ' + err.message) }
  }

  const togglePublish = async (a) => {
    if (!canEdit) return
    const isPublishing = a.status !== 'Published'
    await updateArticleApi(a.id, { status: isPublishing ? 'Published' : 'Draft' })
    loadArticles()
  }

  return (
    <>
      <PageHeader
        title="Bài viết"
        subtitle="Quản lý bài viết — Admin và Biên tập viên được thao tác."
        actions={
          <button className="btn btn-primary btn-sm" type="button" onClick={openCreate} disabled={!canEdit}>
            + Tạo bài viết
          </button>
        }
      />

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-lg-5">
              <label className="form-label mb-1">Tìm kiếm</label>
              <input
                className="form-control"
                placeholder="Tiêu đề / slug / mô tả..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="col-12 col-lg-3">
              <label className="form-label mb-1">Danh mục</label>
              <select className="form-select" value={catId} onChange={(e) => setCatId(e.target.value)}>
                <option value="all">Tất cả</option>
                {activeCategories.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-lg-2">
              <label className="form-label mb-1">Trạng thái</label>
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">Tất cả</option>
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>
            </div>

            <div className="col-12 col-lg-2">
              <button
                className="btn btn-outline-secondary w-100"
                type="button"
                onClick={() => {
                  setQ('')
                  setCatId('all')
                  setStatus('all')
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mt-3">
            <div className="small text-muted">
              Hiển thị: <b>{showingText}</b>
            </div>

            <div className="d-flex align-items-center gap-2">
              <div className="small text-muted">Page size</div>
              <select
                className="form-select form-select-sm"
                style={{ width: 110 }}
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>

              <Pagination
                page={page}
                pageCount={pageCount}
                onPageChange={(p) => setPage(clamp(p, 1, pageCount))}
                size="sm"
                maxButtons={7}
              />
            </div>
          </div>

          {!canEdit ? (
            <div className="alert alert-warning small mt-3 mb-0">Bạn không có quyền chỉnh sửa (cần Admin hoặc Editor).</div>
          ) : null}
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: 90 }}>ID</th>
                <th>Bài viết</th>
                <th style={{ width: 180 }}>Danh mục</th>
                <th style={{ width: 140 }}>Trạng thái</th>
                <th style={{ width: 140 }}>Nổi bật</th>
                <th style={{ width: 140 }}>Cập nhật</th>
                <th style={{ width: 250 }} className="text-end">
                  Hành động
                </th>
              </tr>
            </thead>

            <tbody>
              {paged.map((a) => {
                const catName = activeCategories.find((c) => c.id === a.categoryId)?.name || '—'
                return (
                  <tr key={a.id}>
                    <td className="text-muted">{a.id}</td>
                    <td>
                      <div className="fw-semibold">{a.title}</div>
                      <div className="small text-muted">
                        <code>{a.slug}</code>
                      </div>
                    </td>
                    <td>{catName}</td>
                    <td>
                      {a.status === 'Published' ? (
                        <span className="badge text-bg-success">Published</span>
                      ) : (
                        <span className="badge text-bg-secondary">Draft</span>
                      )}
                    </td>
                    <td>
                      {a.featured ? (
                        <span className="badge text-bg-primary">Yes</span>
                      ) : (
                        <span className="badge text-bg-light text-dark">No</span>
                      )}
                    </td>
                    <td className="text-muted">{a.updatedAt}</td>
                    <td className="text-end">
                      <div className="btn-group">
                        <button
                          className={`btn btn-outline-${a.status === 'Published' ? 'secondary' : 'success'} btn-sm`}
                          onClick={() => togglePublish(a)}
                          disabled={!canEdit}
                        >
                          {a.status === 'Published' ? 'Gỡ' : 'Xuất bản'}
                        </button>
                        <button className="btn btn-outline-primary btn-sm" onClick={() => openEdit(a)} disabled={!canEdit}>
                          Sửa
                        </button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(a)} disabled={!canEdit}>
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="p-3 text-muted">Không có dữ liệu.</div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal create/edit (giữ nguyên phần modal của bạn) */}
      {editing ? (
        <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-xl">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing.mode === 'edit' ? 'Sửa bài viết' : 'Tạo bài viết'}</h5>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12 col-lg-8">
                    <label className="form-label mb-1">Tiêu đề</label>
                    <input
                      className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                      value={draft.title}
                      onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                      placeholder="Nhập tiêu đề bài viết"
                    />
                    {errors.title ? <div className="invalid-feedback">{errors.title}</div> : null}
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label mb-1">Danh mục</label>
                    <select
                      className={`form-select ${errors.categoryId ? 'is-invalid' : ''}`}
                      value={draft.categoryId}
                      onChange={(e) => setDraft((p) => ({ ...p, categoryId: Number(e.target.value) }))}
                    >
                      <option value="">-- Chọn --</option>
                      {activeCategories.map((c) => (
                        <option value={c.id} key={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {errors.categoryId ? <div className="invalid-feedback">{errors.categoryId}</div> : null}
                  </div>

                  <div className="col-12 col-lg-6">
                    <label className="form-label mb-1">Slug</label>
                    <div className="input-group">
                      <input
                        className={`form-control ${errors.slug ? 'is-invalid' : ''}`}
                        value={draft.slug}
                        onChange={(e) => setDraft((p) => ({ ...p, slug: e.target.value }))}
                        placeholder="slug-bai-viet"
                      />
                      <button className="btn btn-outline-secondary" type="button" onClick={autoSlug}>
                        Auto
                      </button>
                      {errors.slug ? <div className="invalid-feedback">{errors.slug}</div> : null}
                    </div>
                    <div className="form-text">Dùng cho URL.</div>
                  </div>

                  <div className="col-12 col-lg-3">
                    <label className="form-label mb-1">Trạng thái</label>
                    <select
                      className="form-select"
                      value={draft.status}
                      onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                    </select>
                  </div>

                  <div className="col-12 col-lg-3">
                    <label className="form-label mb-1">Nổi bật</label>
                    <div className="form-check form-switch mt-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        checked={draft.featured}
                        onChange={(e) => setDraft((p) => ({ ...p, featured: e.target.checked }))}
                        id="featured"
                      />
                      <label className="form-check-label" htmlFor="featured">
                        Featured
                      </label>
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label mb-1">Tóm tắt</label>
                    <textarea
                      className={`form-control ${errors.summary ? 'is-invalid' : ''}`}
                      rows={2}
                      value={draft.summary}
                      onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))}
                      placeholder="Mô tả ngắn hiển thị ở danh sách..."
                    />
                    {errors.summary ? <div className="invalid-feedback">{errors.summary}</div> : null}
                  </div>

                  <div className="col-12">
                    <label className="form-label mb-1">Ảnh cover URL (tạm)</label>
                    <input
                      className="form-control"
                      value={draft.coverUrl}
                      onChange={(e) => setDraft((p) => ({ ...p, coverUrl: e.target.value }))}
                      placeholder="https://..."
                    />
                    <div className="form-text">Sau này thay bằng upload media.</div>
                  </div>

                  <div className="col-12">
                    <label className="form-label mb-1">Nội dung</label>

                    <div className={errors.content ? 'is-invalid' : ''}>
                      <RichTextEditor value={draft.content} onChange={(html) => setDraft((p) => ({ ...p, content: html }))} />
                    </div>

                    {errors.content ? <div className="text-danger small mt-1">{errors.content}</div> : null}
                    <div className="form-text">Có thể chèn link, ảnh (image) và định dạng văn bản.</div>
                  </div>

                  {!canEdit ? (
                    <div className="col-12">
                      <div className="alert alert-warning small mb-0">Bạn không có quyền chỉnh sửa.</div>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-outline-secondary" type="button" onClick={closeModal}>
                  Hủy
                </button>
                <button className="btn btn-primary" type="button" onClick={onSave} disabled={!canEdit}>
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}