import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'
import { fetchAdminComments, updateCommentStatusApi, deleteCommentApi } from '../../api/commentsApi.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

export default function AdminCommentsPage() {
  const { user, hasRole } = useAdminAuth()
  // Admin/Editor duyệt bình luận, Viewer chỉ xem
  const canModerate = hasRole(['Admin', 'Editor'])

  const [items, setItems] = useState([])
  const [totalCount, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all') // all | Pending | Approved | Hidden

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const filteredAll = useMemo(() => {
    const q2 = q.trim().toLowerCase()

    return items
      .filter((c) => (status === 'all' ? true : c.status === status))
      .filter((c) => {
        if (!q2) return true
        return (
          (c.authorName +
            ' ' +
            c.authorEmail +
            ' ' +
            c.articleTitle +
            ' ' +
            c.content).toLowerCase().includes(q2)
        )
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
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

  const loadComments = async () => {
    setLoading(true)
    try {
      const data = await fetchAdminComments({ pageSize: 200 })
      setItems(data.data ?? data.items ?? [])
      setTotal(data.totalCount ?? 0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadComments()
  }, [])

  const setCommentStatus = async (id, nextStatus) => {
    if (!canModerate) return
    await updateCommentStatusApi(id, nextStatus)
    loadComments()
  }

  const onDelete = async (c) => {
    if (!canModerate) return
    if (!confirm(`Xóa bình luận #${c.id} của "${c.authorName}"?`)) return
    await deleteCommentApi(c.id)
    loadComments()
  }

  const badgeFor = (st) => {
    if (st === 'Approved') return 'success'
    if (st === 'Pending') return 'warning'
    if (st === 'Hidden') return 'secondary'
    return 'light'
  }

  const labelFor = (st) => {
    if (st === 'Approved') return 'Đã duyệt'
    if (st === 'Pending') return 'Chờ duyệt'
    if (st === 'Hidden') return 'Đã ẩn'
    return st
  }

  return (
    <>
      <PageHeader
        title="Bình luận"
        subtitle="Duyệt, ẩn và xoá bình luận — Admin và Biên tập viên được thao tác."
      />

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-lg-7">
              <label className="form-label mb-1">Tìm kiếm</label>
              <input
                className="form-control"
                placeholder="Tác giả / email / bài viết / nội dung..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="col-12 col-lg-3">
              <label className="form-label mb-1">Trạng thái</label>
              <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">Tất cả</option>
                <option value="Pending">Chờ duyệt</option>
                <option value="Approved">Đã duyệt</option>
                <option value="Hidden">Đã ẩn</option>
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

          {!canModerate ? (
            <div className="alert alert-warning small mt-3 mb-0">
              Bạn không có quyền duyệt bình luận (cần Admin hoặc Editor).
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
                <th>Bình luận</th>
                <th style={{ width: 240 }}>Bài viết</th>
                <th style={{ width: 140 }}>Trạng thái</th>
                <th style={{ width: 140 }}>Ngày</th>
                <th style={{ width: 260 }} className="text-end">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {paged.map((c) => (
                <tr key={c.id}>
                  <td className="text-muted">{c.id}</td>

                  <td>
                    <div className="fw-semibold">
                      {c.authorName}{' '}
                      <span className="text-muted small">({c.authorEmail})</span>
                    </div>
                    <div className="text-muted small" style={{ maxWidth: 560 }}>
                      {c.content}
                    </div>
                  </td>

                  <td>
                    <div className="fw-semibold">{c.articleTitle}</div>
                    <div className="text-muted small">ArticleID: {c.articleId}</div>
                  </td>

                  <td>
                    <span className={`badge text-bg-${badgeFor(c.status)}`}>{labelFor(c.status)}</span>
                  </td>

                  <td className="text-muted">{c.createdAt}</td>

                  <td className="text-end">
                    <div className="btn-group">
                      <button
                        className="btn btn-outline-success btn-sm"
                        disabled={!canModerate || c.status === 'Approved'}
                        onClick={() => setCommentStatus(c.id, 'Approved')}
                      >
                        Duyệt
                      </button>
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={!canModerate || c.status === 'Hidden'}
                        onClick={() => setCommentStatus(c.id, 'Hidden')}
                      >
                        Ẩn
                      </button>
                      <button
                        className="btn btn-outline-warning btn-sm"
                        disabled={!canModerate || c.status === 'Pending'}
                        onClick={() => setCommentStatus(c.id, 'Pending')}
                      >
                        Đưa về chờ
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        disabled={!canModerate}
                        onClick={() => onDelete(c)}
                      >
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
    </>
  )
}