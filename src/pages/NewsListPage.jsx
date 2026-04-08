import { useCallback, useEffect, useMemo, useState } from 'react'
import useSeo from '../hooks/useSeo.js'
import PageHeader from '../components/PageHeader.jsx'
import NewsCard from '../components/NewsCard.jsx'
import { listPublicArticles, listPublicCategories } from '../storage/publicDb.js'

const PAGE_SIZE = 9

export default function NewsListPage() {
  useSeo({
    title: 'Tin tức & Thông báo | Phường Cao Lãnh — Đồng Tháp',
    description: 'Tin tức, thông báo và hoạt động mới nhất của UBND Phường Cao Lãnh, TP. Cao Lãnh, Đồng Tháp.',
    canonicalPath: '/tin-tuc',
  })

  const [q, setQ]                 = useState('')
  const [catId, setCatId]         = useState('')
  const [page, setPage]           = useState(1)
  const [articles, setArticles]   = useState([])
  const [total, setTotal]         = useState(0)
  const [categories, setCategories] = useState([])
  const [loading, setLoading]     = useState(true)

  // Load categories once
  useEffect(() => {
    listPublicCategories().then(setCategories)
  }, [])

  // Load articles when filters change — debounce search
  const load = useCallback(() => {
    setLoading(true)
    listPublicArticles({
      page,
      pageSize: PAGE_SIZE,
      categoryId: catId || undefined,
      search: q.trim() || undefined,
    }).then(({ items, totalCount }) => {
      setArticles(items)
      setTotal(totalCount)
    }).finally(() => setLoading(false))
  }, [page, catId, q])

  useEffect(() => {
    const t = setTimeout(load, q ? 350 : 0) // debounce search 350ms
    return () => clearTimeout(t)
  }, [load, q])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const reset = () => { setQ(''); setCatId(''); setPage(1) }

  return (
    <div className="container app-section">
      <PageHeader
        title="Tin tức & Thông báo"
        subtitle="Thông tin hoạt động, thông báo và sự kiện tại Phường Cao Lãnh"
        actions={<button className="btn btn-outline-secondary btn-sm" type="button" onClick={reset}>Xoá lọc</button>}
      />

      {/* Bộ lọc */}
      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-7">
              <label className="form-label mb-1 small fw-semibold">Tìm kiếm</label>
              <input className="form-control" placeholder="Nhập tiêu đề hoặc từ khoá..."
                value={q} onChange={e => { setQ(e.target.value); setPage(1) }} />
            </div>
            <div className="col-12 col-md-5">
              <label className="form-label mb-1 small fw-semibold">Danh mục</label>
              <select className="form-select" value={catId}
                onChange={e => { setCatId(e.target.value); setPage(1) }}>
                <option value="">Tất cả danh mục</option>
                {categories.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách */}
      <div className="row g-3">
        {loading
          ? [1,2,3,4,5,6].map(i => (
              <div className="col-12 col-md-6 col-lg-4" key={i}>
                <div className="card h-100">
                  <div className="ratio ratio-16x9 skeleton" />
                  <div className="card-body">
                    <div className="skeleton rounded mb-2" style={{ height: 12 }} />
                    <div className="skeleton rounded mb-1" style={{ height: 12, width: '80%' }} />
                    <div className="skeleton rounded" style={{ height: 12, width: '60%' }} />
                  </div>
                </div>
              </div>
            ))
          : articles.length > 0
            ? articles.map(item => (
                <div className="col-12 col-md-6 col-lg-4" key={item.id}>
                  <NewsCard item={item} />
                </div>
              ))
            : (
              <div className="col-12">
                <div className="alert alert-warning">Không tìm thấy bài viết phù hợp.</div>
              </div>
            )
        }
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <nav className="mt-4">
          <ul className="pagination justify-content-center">
            <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage(p => p - 1)}>‹ Trước</button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => Math.abs(p - page) <= 2 || p === 1 || p === totalPages)
              .map((p, idx, arr) => (
                <>
                  {idx > 0 && arr[idx - 1] !== p - 1 && <li key={`e${p}`} className="page-item disabled"><span className="page-link">…</span></li>}
                  <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(p)}>{p}</button>
                  </li>
                </>
              ))
            }
            <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => setPage(p => p + 1)}>Sau ›</button>
            </li>
          </ul>
          <p className="text-center text-muted small">Tổng {total} bài viết — Trang {page}/{totalPages}</p>
        </nav>
      )}
    </div>
  )
}
