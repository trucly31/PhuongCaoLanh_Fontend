import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { fetchAuditLogs } from '../../api/dashboardApi.js'
import { actionLabel, actionTone, auditActions } from '../mock/auditLogs.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

export default function AdminAuditLogsPage() {
  const [items, setItems] = useState([])
  const [totalCount, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const [q, setQ] = useState('')
  const [action, setAction] = useState('all')
  const [actor, setActor] = useState('all')

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [active, setActive] = useState(null)

  // ── Auto-refresh ────────────────────────────────────────────────────────────
  const debounceRef = useRef(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchAuditLogs({ pageSize: 200 })
      setItems(data.data ?? data.items ?? [])
      setTotal(data.totalCount ?? 0)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const debouncedRefresh = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(refresh, 150)
  }, [refresh])

  const actorOptions = useMemo(() => {
    const set = new Set(items.map((x) => x.actor).filter(Boolean))
    return Array.from(set).sort()
  }, [items])

  const filteredAll = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return items
      .filter((x) => (action === 'all' ? true : x.action === action))
      .filter((x) => (actor === 'all' ? true : x.actor === actor))
      .filter((x) => {
        if (!q2) return true
        return (
          (x.at +
            ' ' +
            x.actor +
            ' ' +
            x.action +
            ' ' +
            x.entityType +
            ' ' +
            x.entityId +
            ' ' +
            x.summary +
            ' ' +
            JSON.stringify(x.meta || {})).toLowerCase().includes(q2)
        )
      })
      .sort((a, b) => String(b.at).localeCompare(String(a.at)))
  }, [items, q, action, actor])

  useEffect(() => {
    setPage(1)
  }, [q, action, actor, pageSize])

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

  return (
    <>
      <PageHeader title="Nhật ký hoạt động" subtitle="Nhật ký thao tác hệ thống — Chỉ đọc, dành cho Quản trị viên." />

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-lg-5">
              <label className="form-label mb-1">Tìm kiếm</label>
              <input
                className="form-control"
                placeholder="Thời gian / user / action / entity / nội dung..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="col-12 col-lg-3">
              <label className="form-label mb-1">Hành động</label>
              <select className="form-select" value={action} onChange={(e) => setAction(e.target.value)}>
                <option value="all">Tất cả</option>
                {auditActions.map((a) => (
                  <option key={a} value={a}>
                    {actionLabel(a)}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-lg-2">
              <label className="form-label mb-1">Người thực hiện</label>
              <select className="form-select" value={actor} onChange={(e) => setActor(e.target.value)}>
                <option value="all">Tất cả</option>
                {actorOptions.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-lg-2">
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-secondary flex-fill"
                  type="button"
                  onClick={() => {
                    setQ('')
                    setAction('all')
                    setActor('all')
                  }}
                >
                  Reset
                </button>
                <button
                  className="btn btn-outline-primary"
                  type="button"
                  title="Làm mới danh sách"
                  onClick={refresh}
                >
                  ↻
                </button>
              </div>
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
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: 90 }}>ID</th>
                <th style={{ width: 180 }}>Thời gian</th>
                <th style={{ width: 140 }}>User</th>
                <th style={{ width: 220 }}>Hành động</th>
                <th>Đối tượng</th>
                <th style={{ width: 120 }} className="text-end">
                  Chi tiết
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((x) => (
                <tr key={x.id}>
                  <td className="text-muted">{x.id}</td>
                  <td className="text-muted">{x.at}</td>
                  <td className="fw-semibold">{x.actor}</td>
                  <td>
                    <span className={`badge text-bg-${actionTone(x.action)}`}>{actionLabel(x.action)}</span>
                  </td>
                  <td>
                    <div className="fw-semibold">{x.entityType || '—'}</div>
                    <div className="text-muted small">{x.entityId || '—'}</div>
                    <div className="text-muted small">{x.summary}</div>
                  </td>
                  <td className="text-end">
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => setActive(x)} type="button">
                      Xem
                    </button>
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

      {active ? (
        <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Audit log #{active.id}</h5>
                <button type="button" className="btn-close" onClick={() => setActive(null)} />
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small">Thời gian</div>
                      <div className="fw-semibold">{active.at}</div>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small">User</div>
                      <div className="fw-semibold">{active.actor}</div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small">Hành động</div>
                      <div className="d-flex align-items-center gap-2">
                        <span className={`badge text-bg-${actionTone(active.action)}`}>{actionLabel(active.action)}</span>
                        <code>{active.action}</code>
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small">Đối tượng</div>
                      <div className="fw-semibold">{active.entityType || '—'}</div>
                      <div className="text-muted small">{active.entityId || '—'}</div>
                      <div className="text-muted small mt-2">{active.summary}</div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="p-3 border rounded-3 bg-white">
                      <div className="text-muted small mb-2">Meta</div>
                      <pre className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify(active.meta || {}, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-outline-secondary" type="button" onClick={() => setActive(null)}>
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