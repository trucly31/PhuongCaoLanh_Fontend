import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'
import { fetchAdminServices, createServiceApi, updateServiceApi, deleteServiceApi } from '../../api/servicesApi.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function validate(d, existing, isEdit) {
  const e = {}
  if (!d.id.trim()) e.id = 'Bắt buộc'
  if (!/^DV\d{3,}$/.test(d.id.trim().toUpperCase())) e.id = 'Mã nên dạng DV001, DV002...'
  if (!d.name.trim()) e.name = 'Bắt buộc'
  if (!d.level.trim()) e.level = 'Bắt buộc'
  if (!d.processingTime.trim()) e.processingTime = 'Bắt buộc'
  if (!d.fee.trim()) e.fee = 'Bắt buộc'

  const idUpper = d.id.trim().toUpperCase()
  const dup = existing.some((s) => {
    if (isEdit && s.id === d._key) return false
    return String(s.id).toUpperCase() === idUpper
  })
  if (dup) e.id = 'Mã DV đã tồn tại'

  // requiredDocs có thể rỗng nhưng nên cảnh báo
  return e
}

function docsToText(docs) {
  if (!docs || docs.length === 0) return ''
  return docs.join('\n')
}

function textToDocs(text) {
  return String(text || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
}

export default function AdminServicesPage() {
  const { user, hasRole } = useAdminAuth()
  const canEdit = hasRole(['Admin', 'Editor'])

  const [items, setItems] = useState([])

  // filters
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all') // all | active | inactive

  // pagination
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // modal
  const [editing, setEditing] = useState(null) // null | { mode:'create'|'edit', key }
  const [draft, setDraft] = useState({
    _key: '',
    id: '',
    name: '',
    level: '',
    processingTime: '',
    fee: '',
    description: '',
    requiredDocsText: '',
    isActive: true,
  })
  const [errors, setErrors] = useState({})

  const filteredAll = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return items
      .filter((s) => {
        if (status === 'active') return s.isActive
        if (status === 'inactive') return !s.isActive
        return true
      })
      .filter((s) => {
        if (!q2) return true
        const docs = (s.requiredDocs || []).join(' ')
        return (
          (s.id + ' ' + s.name + ' ' + s.level + ' ' + s.processingTime + ' ' + s.fee + ' ' + docs + ' ' + (s.description || ''))
            .toLowerCase()
            .includes(q2)
        )
      })
      .sort((a, b) => String(a.id).localeCompare(String(b.id)))
  }, [items, q, status])

  useEffect(() => {
    setPage(1)
  }, [q, status, pageSize])

  const pageCount = useMemo(() => Math.max(1, Math.ceil(filteredAll.length / pageSize)), [filteredAll.length, pageSize])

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

  const loadServices = async () => {
    const data = await fetchAdminServices({ pageSize: 200 })
    setItems(data.data ?? data.items ?? [])
  }

  useEffect(() => {
    loadServices()
  }, [])

  const openCreate = () => {
    setEditing({ mode: 'create' })
    setDraft({
      _key: '',
      id: '',
      name: '',
      level: 'Trực tiếp / Trực tuyến',
      processingTime: '',
      fee: '',
      description: '',
      requiredDocsText: '',
      isActive: true,
    })
    setErrors({})
  }

  const openEdit = (s) => {
    setEditing({ mode: 'edit', key: s.id })
    setDraft({
      _key: s.id,
      id: s.id,
      name: s.name,
      level: s.level,
      processingTime: s.processingTime,
      fee: s.fee,
      description: s.description || '',
      requiredDocsText: docsToText(s.requiredDocs),
      isActive: !!s.isActive,
    })
    setErrors({})
  }

  const closeModal = () => {
    setEditing(null)
    setErrors({})
  }

  const onSave = async () => {
    if (!canEdit) return
    const isEdit = editing?.mode === 'edit'

    const normalized = {
      ...draft,
      id: draft.id.trim().toUpperCase(),
      name: draft.name.trim(),
      level: draft.level.trim(),
      processingTime: draft.processingTime.trim(),
      fee: draft.fee.trim(),
      description: draft.description.trim(),
      requiredDocs: textToDocs(draft.requiredDocsText),
    }

    const v = validate(normalized, items, isEdit)
    setErrors(v)
    if (Object.keys(v).length) return

    if (isEdit) {
      await updateServiceApi(normalized.id, normalized)
    } else {
      await createServiceApi(normalized)
    }
    loadServices()
    closeModal()
  }

  const onDelete = async (s) => {
    if (!canEdit) return
    if (!confirm(`Xóa thủ tục "${s.name}" (${s.id})?`)) return
    await deleteServiceApi(s.id)
    loadServices()
  }

  const toggleActive = async (s) => {
    if (!canEdit) return
    await updateServiceApi(s.id, { isActive: !s.isActive })
    loadServices()
  }

  return (
    <>
      <PageHeader
        title="Thủ tục"
        subtitle="Quản lý thủ tục hành chính công — Admin và Biên tập viên được thao tác."
        actions={
          <button className="btn btn-primary btn-sm" type="button" onClick={openCreate} disabled={!canEdit}>
            + Tạo thủ tục
          </button>
        }
      />

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-lg-7">
              <label className="form-label mb-1">Tìm kiếm</label>
              <input
                className="form-control"
                placeholder="Mã / tên / giấy tờ / lệ phí..."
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
            <div className="col-12 col-lg-2">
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
                <th style={{ width: 120 }}>Mã</th>
                <th>Thủ tục</th>
                <th style={{ width: 220 }}>Thời gian</th>
                <th style={{ width: 160 }}>Lệ phí</th>
                <th style={{ width: 140 }}>Trạng thái</th>
                <th style={{ width: 240 }} className="text-end">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((s) => (
                <tr key={s.id}>
                  <td className="fw-semibold">{s.id}</td>
                  <td>
                    <div className="fw-semibold">{s.name}</div>
                    <div className="small text-muted">{s.level}</div>
                    <div className="small text-muted">Cập nhật: {s.updatedAt}</div>
                  </td>
                  <td>{s.processingTime}</td>
                  <td>{s.fee}</td>
                  <td>
                    {s.isActive ? (
                      <span className="badge text-bg-success">Đang dùng</span>
                    ) : (
                      <span className="badge text-bg-secondary">Tạm ẩn</span>
                    )}
                  </td>
                  <td className="text-end">
                    <div className="btn-group">
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => toggleActive(s)} disabled={!canEdit}>
                        {s.isActive ? 'Ẩn' : 'Hiện'}
                      </button>
                      <button className="btn btn-outline-primary btn-sm" onClick={() => openEdit(s)} disabled={!canEdit}>
                        Sửa
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(s)} disabled={!canEdit}>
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
          <div className="modal-dialog modal-dialog-centered modal-xl">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing.mode === 'edit' ? 'Sửa thủ tục' : 'Tạo thủ tục'}</h5>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12 col-lg-3">
                    <label className="form-label mb-1">Mã thủ tục</label>
                    <input
                      className={`form-control ${errors.id ? 'is-invalid' : ''}`}
                      value={draft.id}
                      onChange={(e) => setDraft((p) => ({ ...p, id: e.target.value }))}
                      placeholder="DV001"
                    />
                    {errors.id ? <div className="invalid-feedback">{errors.id}</div> : null}
                    <div className="form-text">Ví dụ: DV001</div>
                  </div>

                  <div className="col-12 col-lg-9">
                    <label className="form-label mb-1">Tên thủ tục</label>
                    <input
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Xác nhận cư trú"
                    />
                    {errors.name ? <div className="invalid-feedback">{errors.name}</div> : null}
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label mb-1">Hình thức</label>
                    <input
                      className={`form-control ${errors.level ? 'is-invalid' : ''}`}
                      value={draft.level}
                      onChange={(e) => setDraft((p) => ({ ...p, level: e.target.value }))}
                      placeholder="Trực tiếp / Trực tuyến"
                    />
                    {errors.level ? <div className="invalid-feedback">{errors.level}</div> : null}
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label mb-1">Thời gian xử lý</label>
                    <input
                      className={`form-control ${errors.processingTime ? 'is-invalid' : ''}`}
                      value={draft.processingTime}
                      onChange={(e) => setDraft((p) => ({ ...p, processingTime: e.target.value }))}
                      placeholder="01 - 03 ngày làm việc"
                    />
                    {errors.processingTime ? <div className="invalid-feedback">{errors.processingTime}</div> : null}
                  </div>

                  <div className="col-12 col-lg-4">
                    <label className="form-label mb-1">Lệ phí</label>
                    <input
                      className={`form-control ${errors.fee ? 'is-invalid' : ''}`}
                      value={draft.fee}
                      onChange={(e) => setDraft((p) => ({ ...p, fee: e.target.value }))}
                      placeholder="Miễn phí"
                    />
                    {errors.fee ? <div className="invalid-feedback">{errors.fee}</div> : null}
                  </div>

                  <div className="col-12">
                    <label className="form-label mb-1">Mô tả</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={draft.description}
                      onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
                      placeholder="Mô tả ngắn..."
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label mb-1">Giấy tờ cần chuẩn bị (mỗi dòng 1 mục)</label>
                    <textarea
                      className="form-control"
                      rows={5}
                      value={draft.requiredDocsText}
                      onChange={(e) => setDraft((p) => ({ ...p, requiredDocsText: e.target.value }))}
                      placeholder="CCCD/CMND&#10;Tờ khai theo mẫu&#10;..."
                    />
                    <div className="form-text">Sẽ hiển thị như danh sách bullet ở phía người dùng.</div>
                  </div>

                  <div className="col-12">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        checked={draft.isActive}
                        onChange={(e) => setDraft((p) => ({ ...p, isActive: e.target.checked }))}
                        id="svcActive"
                      />
                      <label className="form-check-label" htmlFor="svcActive">
                        Kích hoạt thủ tục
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