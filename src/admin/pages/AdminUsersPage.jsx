import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'
import { fetchUsersApi, createUserApi, updateUserApi, deleteUserApi } from '../../api/usersApi.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function validate(u, isEdit) {
  const e = {}
  if (!u.username.trim()) e.username = 'Bắt buộc'
  if (!u.fullName.trim()) e.fullName = 'Bắt buộc'
  if (!u.role) e.role = 'Bắt buộc'
  if (!isEdit && u.username.trim().length < 3) e.username = 'Tối thiểu 3 ký tự'
  return e
}

export default function AdminUsersPage() {
  const { user, hasRole } = useAdminAuth()
  const canEdit = hasRole(['Admin'])

  const [q, setQ] = useState('')
  const [items, setItems] = useState([])
  const [totalCount, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  // pagination
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [editing, setEditing] = useState(null) // user object | null
  const [draft, setDraft] = useState({ username: '', fullName: '', role: 'Viewer', isActive: true })
  const [errors, setErrors] = useState({})

  const filteredAll = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return items
      .filter((u) => {
        if (!q2) return true
        return (u.username + ' ' + u.fullName + ' ' + u.role).toLowerCase().includes(q2)
      })
      .sort((a, b) => (a.id || 0) - (b.id || 0))
  }, [items, q])

  // reset page on filter changes
  useEffect(() => {
    setPage(1)
  }, [q, pageSize])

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
    setEditing({ id: null })
    setDraft({ username: '', fullName: '', role: 'Viewer', isActive: true })
    setErrors({})
  }

  const openEdit = (u) => {
    setEditing(u)
    setDraft({ username: u.username, fullName: u.fullName, role: u.role, isActive: u.isActive })
    setErrors({})
  }

  const closeModal = () => {
    setEditing(null)
    setErrors({})
  }

  const loadUsers = async () => {
    setLoading(true)
    try {
      const data = await fetchUsersApi({ pageSize: 200 })
      setItems(data.data ?? data.items ?? [])
      setTotal(data.totalCount ?? 0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadUsers() }, [])

  const onSave = async () => {
    if (!canEdit) return
    const isEdit = !!editing?.id
    const v = validate(draft, isEdit)
    setErrors(v)
    if (Object.keys(v).length) return

    if (isEdit) {
      await updateUserApi(editing.id, draft)
    } else {
      await createUserApi(draft)
    }

    await loadUsers()
    closeModal()
  }

  const onDelete = async (u) => {
    if (!canEdit) return
    if (!confirm(`Xóa user ${u.username}?`)) return
    await deleteUserApi(u.id)
    await loadUsers()
  }

  return (
    <>
      <PageHeader
        title="Người dùng"
        subtitle="Quản lý tài khoản và phân quyền — Chỉ Quản trị viên được sửa và xoá."
        actions={
          <>
            <button className="btn btn-primary btn-sm" type="button" onClick={openCreate} disabled={!canEdit}>
              + Tạo tài khoản
            </button>
          </>
        }
      />

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-8">
              <label className="form-label mb-1">Tìm kiếm</label>
              <input
                className="form-control"
                placeholder="username / họ tên / role..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="col-12 col-md-4">
              <button className="btn btn-outline-secondary w-100" type="button" onClick={() => setQ('')}>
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
            <div className="alert alert-warning small mt-3 mb-0">Bạn đang đăng nhập không phải Admin nên chỉ xem được.</div>
          ) : null}
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: 90 }}>ID</th>
                <th>Username</th>
                <th>Họ tên</th>
                <th style={{ width: 140 }}>Role</th>
                <th style={{ width: 140 }}>Trạng thái</th>
                <th style={{ width: 200 }} className="text-end">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((u) => (
                <tr key={u.id}>
                  <td className="text-muted">{u.id}</td>
                  <td className="fw-semibold">{u.username}</td>
                  <td>{u.fullName}</td>
                  <td>
                    <span className="badge text-bg-primary">{u.role}</span>
                  </td>
                  <td>
                    {u.isActive ? (
                      <span className="badge text-bg-success">Active</span>
                    ) : (
                      <span className="badge text-bg-secondary">Disabled</span>
                    )}
                  </td>
                  <td className="text-end">
                    <div className="btn-group">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => openEdit(u)} disabled={!canEdit}>
                        Sửa
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(u)} disabled={!canEdit}>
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

      {/* Modal (giữ nguyên phần modal của bạn) */}
      {editing ? (
        <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing.id ? 'Sửa tài khoản' : 'Tạo tài khoản'}</h5>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>

              <div className="modal-body">
                <div className="mb-2">
                  <label className="form-label mb-1">Username</label>
                  <input
                    className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                    value={draft.username}
                    onChange={(e) => setDraft((p) => ({ ...p, username: e.target.value }))}
                    disabled={!!editing.id}
                  />
                  {errors.username ? <div className="invalid-feedback">{errors.username}</div> : null}
                </div>

                <div className="mb-2">
                  <label className="form-label mb-1">Họ tên</label>
                  <input
                    className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                    value={draft.fullName}
                    onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))}
                  />
                  {errors.fullName ? <div className="invalid-feedback">{errors.fullName}</div> : null}
                </div>

                <div className="mb-2">
                  <label className="form-label mb-1">Role</label>
                  <select
                    className={`form-select ${errors.role ? 'is-invalid' : ''}`}
                    value={draft.role}
                    onChange={(e) => setDraft((p) => ({ ...p, role: e.target.value }))}
                  >
                    {['Admin','Editor','Viewer'].map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  {errors.role ? <div className="invalid-feedback">{errors.role}</div> : null}
                </div>

                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={draft.isActive}
                    onChange={(e) => setDraft((p) => ({ ...p, isActive: e.target.checked }))}
                    id="isActive"
                  />
                  <label className="form-check-label" htmlFor="isActive">
                    Kích hoạt tài khoản
                  </label>
                </div>

                {!canEdit ? <div className="alert alert-warning small mt-3 mb-0">Bạn không có quyền chỉnh sửa.</div> : null}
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