import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { slugify } from '../../utils/slugify.js'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'
import { fetchCategoriesTree, createCategoryApi, updateCategoryApi, deleteCategoryApi } from '../../api/categoriesApi.js'


function validate(draft, existing, isEdit) {
  const e = {}
  if (!draft.name.trim()) e.name = 'Bắt buộc'
  if (!draft.slug.trim()) e.slug = 'Bắt buộc'

  const slugLower = draft.slug.trim().toLowerCase()
  const dup = existing.some((c) => {
    if (isEdit && c.id === draft.id) return false
    return c.slug.toLowerCase() === slugLower
  })
  if (dup) e.slug = 'Slug đã tồn tại'

  if (draft.slug.includes(' ')) e.slug = 'Slug không được có khoảng trắng'
  return e
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

export default function AdminCategoriesPage() {
  const { user, hasRole } = useAdminAuth()
  const canEdit = hasRole(['Admin', 'Editor'])

  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all') // all | active | inactive

  // pagination state
  const [page, setPage] = useState(1) // 1-based
  const [pageSize, setPageSize] = useState(5)

  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({
    id: null,
    name: '',
    slug: '',
    description: '',
    isActive: true,
  })
  const [errors, setErrors] = useState({})

  const filteredAll = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return items
      .filter((c) => {
        if (status === 'active') return c.isActive
        if (status === 'inactive') return !c.isActive
        return true
      })
      .filter((c) => {
        if (!q2) return true
        return (c.name + ' ' + c.slug + ' ' + (c.description || '')).toLowerCase().includes(q2)
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
  }, [items, q, status])

  // reset về trang 1 khi filter/search/pageSize thay đổi
  useEffect(() => {
    setPage(1)
  }, [q, status, pageSize])

  const pageCount = useMemo(() => {
    return Math.max(1, Math.ceil(filteredAll.length / pageSize))
  }, [filteredAll.length, pageSize])

  // nếu đang ở trang vượt quá pageCount (do xóa item), clamp lại
  useEffect(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredAll.slice(start, end)
  }, [filteredAll, page, pageSize])

  const showingText = useMemo(() => {
    if (filteredAll.length === 0) return '0 / 0'
    const start = (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, filteredAll.length)
    return `${start}–${end} / ${filteredAll.length}`
  }, [filteredAll.length, page, pageSize])

  const loadCats = async () => {
    const data = await fetchCategoriesTree()
    setItems(data)
  }

  useEffect(() => {
    loadCats()
  }, [])

  const openCreate = () => {
    setEditing({ mode: 'create' })
    setDraft({ id: null, name: '', slug: '', description: '', isActive: true })
    setErrors({})
  }

  const openEdit = (c) => {
    setEditing({ mode: 'edit', id: c.id })
    setDraft({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description || '',
      isActive: !!c.isActive,
    })
    setErrors({})
  }

  const closeModal = () => {
    setEditing(null)
    setErrors({})
  }

  const autoSlug = () => {
    setDraft((p) => ({ ...p, slug: slugify(p.name) }))
  }

  const onSave = async () => {
    if (!canEdit) return
    const isEdit = editing?.mode === 'edit'
    const v = validate(draft, items, isEdit)
    setErrors(v)
    if (Object.keys(v).length) return

    if (isEdit) {
      await updateCategoryApi(draft.id, draft)
    } else {
      await createCategoryApi(draft)
    }
    loadCats()
    closeModal()
  }

  const onDelete = async (c) => {
    if (!canEdit) return
    if (!confirm(`Xóa danh mục "${c.name}"?`)) return
    await deleteCategoryApi(c.id)
    loadCats()
  }

  const toggleActive = async (c) => {
    if (!canEdit) return
    await updateCategoryApi(c.id, { isActive: !c.isActive })
    loadCats()
  }

  return (
    <>
      <PageHeader
        title="Danh mục"
        subtitle="Quản lý danh mục tin tức — Admin và Biên tập viên được thao tác."
        actions={
          <button className="btn btn-primary btn-sm" type="button" onClick={openCreate} disabled={!canEdit}>
            + Tạo danh mục
          </button>
        }
      />

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-lg-6">
              <label className="form-label mb-1">Tìm kiếm</label>
              <input
                className="form-control"
                placeholder="Tên / slug / mô tả..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="col-12 col-lg-3">
              <label className="form-label mb-1">Trạng thái</label>
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">Tất cả</option>
                <option value="active">Đang dùng</option>
                <option value="inactive">Tạm ẩn</option>
              </select>
            </div>
            <div className="col-12 col-lg-3">
              <button
                className="btn btn-outline-secondary w-100"
                type="button"
                onClick={() => {
                  setQ('')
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
            <div className="alert alert-warning small mt-3 mb-0">
              Bạn không có quyền chỉnh sửa (cần Admin hoặc Editor).
            </div>
          ) : null}
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: 90 }}>ID</th>
                <th>Tên danh mục</th>
                <th style={{ width: 220 }}>Slug</th>
                <th>Mô tả</th>
                <th style={{ width: 140 }}>Trạng thái</th>
                <th style={{ width: 210 }} className="text-end">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((c) => (
                <tr key={c.id}>
                  <td className="text-muted">{c.id}</td>
                  <td className="fw-semibold">{c.name}</td>
                  <td>
                    <code>{c.slug}</code>
                  </td>
                  <td className="text-muted">{c.description}</td>
                  <td>
                    {c.isActive ? (
                      <span className="badge text-bg-success">Đang dùng</span>
                    ) : (
                      <span className="badge text-bg-secondary">Tạm ẩn</span>
                    )}
                  </td>
                  <td className="text-end">
                    <div className="btn-group">
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => toggleActive(c)} disabled={!canEdit}>
                        {c.isActive ? 'Ẩn' : 'Hiện'}
                      </button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => openEdit(c)} disabled={!canEdit}>
                        Sửa
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(c)} disabled={!canEdit}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="p-3 text-muted">Không có dữ liệu.</div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal create/edit */}
      {editing ? (
        <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing.mode === 'edit' ? 'Sửa danh mục' : 'Tạo danh mục'}</h5>
                <button type="button" className="btn-close" onClick={() => closeModal()} />
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label mb-1">Tên danh mục</label>
                    <input
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Ví dụ: Thông báo"
                    />
                    {errors.name ? <div className="invalid-feedback">{errors.name}</div> : null}
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label mb-1">Slug</label>
                    <div className="input-group">
                      <input
                        className={`form-control ${errors.slug ? 'is-invalid' : ''}`}
                        value={draft.slug}
                        onChange={(e) => setDraft((p) => ({ ...p, slug: e.target.value }))}
                        placeholder="thong-bao"
                      />
                      <button className="btn btn-outline-secondary" type="button" onClick={autoSlug}>
                        Auto
                      </button>
                      {errors.slug ? <div className="invalid-feedback">{errors.slug}</div> : null}
                    </div>
                    <div className="form-text">Dùng cho URL, nên viết-khong-dau.</div>
                  </div>

                  <div className="col-12">
                    <label className="form-label mb-1">Mô tả</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={draft.description}
                      onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                      placeholder="Mô tả ngắn..."
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        checked={draft.isActive}
                        onChange={(e) => setDraft((p) => ({ ...p, isActive: e.target.checked }))}
                        id="catActive"
                      />
                      <label className="form-check-label" htmlFor="catActive">
                        Kích hoạt danh mục
                      </label>
                    </div>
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