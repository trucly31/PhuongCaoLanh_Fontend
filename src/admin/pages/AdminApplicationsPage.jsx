import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'
import { fetchAdminApplications, updateApplicationStatusApi } from '../../api/applicationsApi.js'
import { applicationStatuses, statusLabel, statusTone } from '../mock/applications.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

export default function AdminApplicationsPage() {
  const { user, hasRole } = useAdminAuth()
  const canUpdate = hasRole(['Admin', 'Editor'])

  const [items, setItems] = useState([])
  const [totalCount, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  // filters
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all') // all | Submitted | Received | Processing | Completed | Rejected

  // pagination
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // detail modal
  const [active, setActive] = useState(null) // application | null

  const filteredAll = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return items
      .filter((x) => (status === 'all' ? true : x.status === status))
      .filter((x) => {
        if (!q2) return true
        return (
          (x.id +
            ' ' +
            x.serviceId +
            ' ' +
            x.serviceName +
            ' ' +
            x.applicantName +
            ' ' +
            x.phone +
            ' ' +
            (x.note || '')).toLowerCase().includes(q2)
        )
      })
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  }, [items, q, status])

  useEffect(() => {
    setPage(1)
  }, [q, status, pageSize])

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

  const loadApps = async () => {
    setLoading(true)
    try {
      const data = await fetchAdminApplications({ pageSize: 200 })
      setItems(data.data ?? data.items ?? [])
      setTotal(data.totalCount ?? 0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApps()
  }, [])

  const setAppStatus = async (appId, nextStatus) => {
    if (!canUpdate) return
    const updated = await updateApplicationStatusApi(appId, { status: nextStatus })
    loadApps()
    if (active?.id === appId) setActive(updated)
  }

  const closeModal = () => setActive(null)

  return (
    <>
      <PageHeader
        title="Hồ sơ"
        subtitle="Danh sách hồ sơ nhân dân nộp trực tuyến — Admin và Biên tập viên cập nhật trạng thái."
      />

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-lg-7">
              <label className="form-label mb-1">Tìm kiếm</label>
              <input
                className="form-control"
                placeholder="Mã hồ sơ / thủ tục / người nộp / SĐT..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="col-12 col-lg-3">
              <label className="form-label mb-1">Trạng thái</label>
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">Tất cả</option>
                {applicationStatuses.map((st) => (
                  <option key={st} value={st}>
                    {statusLabel(st)}
                  </option>
                ))}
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

          {!canUpdate ? (
            <div className="alert alert-warning small mt-3 mb-0">
              Bạn không có quyền cập nhật trạng thái (cần Admin hoặc Editor).
            </div>
          ) : null}
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: 140 }}>Mã hồ sơ</th>
                <th>Người nộp</th>
                <th style={{ width: 260 }}>Thủ tục</th>
                <th style={{ width: 170 }}>Trạng thái</th>
                <th style={{ width: 140 }}>Cập nhật</th>
                <th style={{ width: 300 }} className="text-end">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((x) => (
                <tr key={x.id}>
                  <td className="fw-semibold">{x.id}</td>

                  <td>
                    <div className="fw-semibold">{x.applicantName}</div>
                    <div className="small text-muted">{x.phone}</div>
                  </td>

                  <td>
                    <div className="fw-semibold">
                      {x.serviceName} <span className="text-muted">({x.serviceId})</span>
                    </div>
                    <div className="small text-muted">Phân công: {x.assignedTo || '—'}</div>
                  </td>

                  <td>
                    <span className={`badge text-bg-${statusTone(x.status)}`}>{statusLabel(x.status)}</span>
                  </td>

                  <td className="text-muted">{x.updatedAt}</td>

                  <td className="text-end">
                    <div className="btn-group">
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => setActive(x)}>
                        Chi tiết
                      </button>

                      <button
                        className="btn btn-outline-primary btn-sm"
                        disabled={!canUpdate}
                        onClick={() => setAppStatus(x.id, 'Tiếp nhận')}
                      >
                        Tiếp nhận
                      </button>
                      <button
                        className="btn btn-outline-warning btn-sm"
                        disabled={!canUpdate}
                        onClick={() => setAppStatus(x.id, 'Xử lý')}
                      >
                        Xử lý
                      </button>
                      <button
                        className="btn btn-outline-success btn-sm"
                        disabled={!canUpdate}
                        onClick={() => setAppStatus(x.id, 'Hoàn thành')}
                      >
                        Hoàn thành
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        disabled={!canUpdate}
                        onClick={() => setAppStatus(x.id, 'Từ chối')}
                      >
                        Từ chối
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

      {/* Detail Modal */}
      {active ? (
        <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Chi tiết hồ sơ {active.id}</h5>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small">Người nộp</div>
                      <div className="fw-semibold">{active.applicantName}</div>
                      <div className="text-muted small">{active.phone}</div>
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small">Thủ tục</div>
                      <div className="fw-semibold">{active.serviceName}</div>
                      <div className="text-muted small">{active.serviceId}</div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small">Nội dung / ghi chú</div>
                      <div>{active.note}</div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between">
                      <div>
                        <span className={`badge text-bg-${statusTone(active.status)}`}>{statusLabel(active.status)}</span>
                        <span className="text-muted small ms-2">
                          Tạo: {active.createdAt} • Cập nhật: {active.updatedAt}
                        </span>
                      </div>

                      <div className="btn-group">
                        <button className="btn btn-outline-primary btn-sm" disabled={!canUpdate} onClick={() => setAppStatus(active.id, 'Received')}>
                          Tiếp nhận
                        </button>
                        <button className="btn btn-outline-warning btn-sm" disabled={!canUpdate} onClick={() => setAppStatus(active.id, 'Processing')}>
                          Xử lý
                        </button>
                        <button className="btn btn-outline-success btn-sm" disabled={!canUpdate} onClick={() => setAppStatus(active.id, 'Completed')}>
                          Hoàn thành
                        </button>
                        <button className="btn btn-outline-danger btn-sm" disabled={!canUpdate} onClick={() => setAppStatus(active.id, 'Rejected')}>
                          Từ chối
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="fw-semibold mb-2">Lịch sử xử lý</div>
                    <div className="table-responsive">
                      <table className="table table-sm mb-0">
                        <thead className="table-light">
                          <tr>
                            <th style={{ width: 140 }}>Thời gian</th>
                            <th style={{ width: 140 }}>Người</th>
                            <th>Trạng thái</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(active.history || []).slice().reverse().map((h, idx) => (
                            <tr key={idx}>
                              <td className="text-muted">{h.at}</td>
                              <td className="text-muted">{h.by}</td>
                              <td>
                                <span className={`badge text-bg-${statusTone(h.action)}`}>{statusLabel(h.action)}</span>
                              </td>
                            </tr>
                          ))}
                          {(active.history || []).length === 0 ? (
                            <tr>
                              <td colSpan={3} className="text-muted">
                                Chưa có lịch sử.
                              </td>
                            </tr>
                          ) : null}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-outline-secondary" type="button" onClick={closeModal}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}