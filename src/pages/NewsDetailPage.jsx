import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useSeo from '../hooks/useSeo.js'
import PageHeader from '../components/PageHeader.jsx'
import { formatDate } from '../utils/formatDate.js'
import { getPublicArticleBySlug, listPublicArticles } from '../storage/publicDb.js'
import { fetchCommentsByArticle, postCommentApi } from '../api/commentsApi.js'

export default function NewsDetailPage() {
  const { slug } = useParams()

  const [item, setItem]       = useState(null)
  const [latest, setLatest]   = useState([])
  const [loading, setLoading] = useState(true)
  const [comments, setComments] = useState([])
  const [commentForm, setCommentForm] = useState({ content: '', guestName: '', guestEmail: '' })
  const [commentSending, setCommentSending] = useState(false)
  const [commentMsg, setCommentMsg] = useState('')

  useSeo({
    title: item ? `${item.title} | Tin tức | Phường Cao Lãnh` : 'Tin tức | Phường Cao Lãnh',
    description: item?.summary || 'Chi tiết bài viết.',
    canonicalPath: item ? `/tin-tuc/${item.slug}` : '/tin-tuc',
  })

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getPublicArticleBySlug(slug),
      listPublicArticles({ pageSize: 5 }),
    ]).then(([art, { items }]) => {
      setItem(art)
      setLatest(items.filter(x => x.slug !== slug).slice(0, 4))
    }).finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (item?.id) {
      fetchCommentsByArticle(item.id).then(setComments).catch(() => setComments([]))
    }
  }, [item?.id])

  const submitComment = async e => {
    e.preventDefault()
    if (!commentForm.content.trim()) return
    setCommentSending(true)
    try {
      await postCommentApi({ articleId: item.id, ...commentForm })
      setCommentMsg('Bình luận của bạn đã được gửi và đang chờ duyệt.')
      setCommentForm({ content: '', guestName: '', guestEmail: '' })
    } catch (err) {
      setCommentMsg(`Lỗi: ${err.message}`)
    } finally {
      setCommentSending(false)
    }
  }

  if (loading) return (
    <div className="container app-section">
      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <div className="card"><div className="card-body">
            <div className="skeleton rounded mb-3" style={{ height: 200 }} />
            <div className="skeleton rounded mb-2" style={{ height: 20, width: '80%' }} />
            <div className="skeleton rounded" style={{ height: 16, width: '60%' }} />
          </div></div>
        </div>
      </div>
    </div>
  )

  if (!item) return (
    <div className="container app-section">
      <div className="alert alert-danger">Không tìm thấy bài viết.</div>
      <Link className="btn btn-outline-success" to="/tin-tuc">← Quay lại danh sách</Link>
    </div>
  )

  return (
    <div className="container app-section">
      <PageHeader
        title="Chi tiết tin tức"
        subtitle={item.categoryName || 'Tin tức'}
        actions={<Link className="btn btn-outline-success btn-sm" to="/tin-tuc">← Danh sách</Link>}
      />

      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <div className="card">
            {item.imageUrl && (
              <div className="ratio ratio-16x9">
                <img src={item.imageUrl} className="card-img-top" alt={item.title}
                  style={{ objectFit: 'cover' }} loading="lazy" />
              </div>
            )}
            <div className="card-body">
              <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                <span className="badge badge-soft">{item.categoryName}</span>
                <span className="text-muted small">{formatDate(item.publishedAt || item.createdAt)}</span>
                <span className="text-muted small">👁 {item.viewCount} lượt xem</span>
              </div>
              <h1 className="h4 text-dark fw-bold">{item.title}</h1>
              {item.summary && <p className="text-muted-2 border-bottom pb-3 mb-3">{item.summary}</p>}
              <div className="article-content" dangerouslySetInnerHTML={{ __html: item.content }} />
              <div className="d-flex flex-wrap gap-2 mt-4">
                <button className="btn btn-success btn-sm" type="button"
                  onClick={() => navigator.clipboard?.writeText(location.href)}>
                  🔗 Sao chép liên kết
                </button>
              </div>
            </div>
          </div>

          {/* Bình luận */}
          <div className="card mt-3">
            <div className="card-body">
              <div className="fw-semibold text-dark mb-3">
                💬 Bình luận ({comments.length})
              </div>

              {/* Hiển thị bình luận */}
              {comments.length > 0 ? (
                <div className="mb-4">
                  {comments.map(c => (
                    <div key={c.id} className="d-flex gap-2 mb-3">
                      <div className="bg-success bg-opacity-10 rounded-circle flex-shrink-0 d-flex align-items-center justify-content-center"
                        style={{ width: 36, height: 36, fontSize: 14 }}>
                        {(c.userName || c.guestName || '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-grow-1">
                        <div className="small fw-semibold">{c.userName || c.guestName || 'Ẩn danh'}</div>
                        <div className="small text-muted mb-1">{formatDate(c.createdAt)}</div>
                        <div className="small">{c.content}</div>
                        {c.replies?.map(r => (
                          <div key={r.id} className="ms-3 mt-2 p-2 rounded-2" style={{ background: '#f8f9fa' }}>
                            <div className="small fw-semibold">{r.userName || r.guestName}</div>
                            <div className="small">{r.content}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted small mb-3">Chưa có bình luận. Hãy là người đầu tiên!</p>
              )}

              {/* Form gửi bình luận */}
              {commentMsg ? (
                <div className={`alert ${commentMsg.startsWith('Lỗi') ? 'alert-danger' : 'alert-success'} small`}>
                  {commentMsg}
                </div>
              ) : null}
              <form onSubmit={submitComment}>
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <input className="form-control form-control-sm" placeholder="Họ tên *"
                      value={commentForm.guestName}
                      onChange={e => setCommentForm(p => ({ ...p, guestName: e.target.value }))} />
                  </div>
                  <div className="col-6">
                    <input className="form-control form-control-sm" placeholder="Email *" type="email"
                      value={commentForm.guestEmail}
                      onChange={e => setCommentForm(p => ({ ...p, guestEmail: e.target.value }))} />
                  </div>
                </div>
                <textarea className="form-control form-control-sm mb-2" rows={3}
                  placeholder="Nhập bình luận của bạn..."
                  value={commentForm.content}
                  onChange={e => setCommentForm(p => ({ ...p, content: e.target.value }))} />
                <button className="btn btn-success btn-sm" type="submit" disabled={commentSending}>
                  {commentSending ? 'Đang gửi...' : '📤 Gửi bình luận'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-12 col-lg-4">
          <div className="card mb-3">
            <div className="card-body">
              <div className="fw-semibold mb-2 text-dark">Thao tác nhanh</div>
              <div className="d-grid gap-2">
                <Link className="btn btn-outline-success btn-sm" to="/dich-vu-hanh-chinh">📋 Tra cứu dịch vụ hành chính</Link>
                <Link className="btn btn-outline-secondary btn-sm" to="/lien-he">✉️ Gửi phản ánh/kiến nghị</Link>
              </div>
            </div>
          </div>

          {latest.length > 0 && (
            <div className="card">
              <div className="card-body">
                <div className="fw-semibold mb-2 text-dark">📰 Tin mới nhất</div>
                <div className="d-grid gap-2">
                  {latest.map(x => (
                    <Link key={x.id} to={`/tin-tuc/${x.slug}`} className="p-2 rounded-3 border text-body text-decoration-none">
                      <div className="small text-muted">{formatDate(x.createdAt)}</div>
                      <div className="small fw-semibold" style={{ lineHeight: 1.4 }}>{x.title}</div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
