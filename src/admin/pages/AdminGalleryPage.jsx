import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../../components/PageHeader.jsx'
import Pagination from '../components/Pagination.jsx'
import { useAdminAuth } from '../auth/AdminAuthContext.jsx'
import { fetchMedia, uploadMediaApi, updateMediaApi, deleteMediaApi } from '../../api/mediaApi.js'
import { galleryTopics as defaultTopics, galleryVideos as defaultVideos } from '../../mock/gallery.js'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function validateImage(d) {
  const e = {}
  if (!d.title.trim()) e.title = 'Bắt buộc'
  if (!d.topicId) e.topicId = 'Bắt buộc'
  if (!d.url.trim()) e.url = 'Bắt buộc'
  return e
}

function validateVideo(d) {
  const e = {}
  if (!d.title.trim()) e.title = 'Bắt buộc'
  // embedUrl can be empty in your mock, but for admin we require it so it actually shows something
  if (!d.embedUrl.trim()) e.embedUrl = 'Bắt buộc'
  return e
}

export default function AdminGalleryPage() {
  const { user, hasRole } = useAdminAuth()
  const canEdit = hasRole(['Admin'])

  const [q, setQ] = useState('')
  const [topicId, setTopicId] = useState('all')

  // pagination (images)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(9)

  const [activeTab, setActiveTab] = useState('images') // images | videos | topics

  const [imgModal, setImgModal] = useState(null) // {mode:'create'|'edit', item?}
  const [imgDraft, setImgDraft] = useState({ title: '', topicId: '', url: '' })
  const [imgErrors, setImgErrors] = useState({})

  const [vidModal, setVidModal] = useState(null)
  const [vidDraft, setVidDraft] = useState({ id: '', title: '', embedUrl: '' })
  const [vidErrors, setVidErrors] = useState({})

  const [topicModal, setTopicModal] = useState(null) // {mode:'create'|'edit', item?} | {mode:'delete', item?}
  const [topicDraft, setTopicDraft] = useState({ id: '', name: '' })
  const [topicErrors, setTopicErrors] = useState({})
  const [deleteMode, setDeleteMode] = useState('move') // move | delete
  const [moveToTopicId, setMoveToTopicId] = useState('')

  const [topics, setTopics] = useState(defaultTopics)
  const [imagesAll, setImagesAll] = useState([])
  const [videosAll, setVideosAll] = useState(defaultVideos)

  const loadImages = async () => {
    try {
      const data = await fetchMedia({ pageSize: 200, mediaType: 0 })
      setImagesAll(data.data ?? data.items ?? [])
    } catch {
      setImagesAll([])
    }
  }

  useEffect(() => {
    loadImages()
  }, [])

  const filteredImages = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return imagesAll
      .filter((x) => (topicId === 'all' ? true : String(x.topicId) === String(topicId)))
      .filter((x) => (!q2 ? true : (x.title + ' ' + x.url).toLowerCase().includes(q2)))
      .slice()
      .sort((a, b) => (b.id || 0) - (a.id || 0))
  }, [imagesAll, q, topicId])

  const pageCount = useMemo(() => Math.max(1, Math.ceil(filteredImages.length / pageSize)), [filteredImages.length, pageSize])

  const pagedImages = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredImages.slice(start, start + pageSize)
  }, [filteredImages, page, pageSize])

  const showingText = useMemo(() => {
    if (filteredImages.length === 0) return '0 / 0'
    const start = (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, filteredImages.length)
    return `${start}–${end} / ${filteredImages.length}`
  }, [filteredImages.length, page, pageSize])

  // keep page in range
  useMemo(() => {
    if (page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  const topicName = (id) => topics.find((t) => t.id === id)?.name || id

  // ---- Images CRUD ----
  const openCreateImage = () => {
    setImgModal({ mode: 'create' })
    setImgDraft({ title: '', topicId: topics[0]?.id || '', url: '' })
    setImgErrors({})
  }

  const openEditImage = (item) => {
    setImgModal({ mode: 'edit', item })
    setImgDraft({ title: item.title || '', topicId: item.topicId || '', url: item.url || '' })
    setImgErrors({})
  }

  const closeImageModal = () => {
    setImgModal(null)
    setImgErrors({})
  }

  const saveImage = async () => {
    if (!canEdit) return
    const v = validateImage(imgDraft)
    setImgErrors(v)
    if (Object.keys(v).length) return

    if (imgModal?.mode === 'edit') {
      await updateMediaApi(imgModal.item.id, imgDraft)
    } else {
      await uploadMediaApi(imgDraft)
    }
    await loadImages()
    closeImageModal()
  }

  const removeImage = async (item) => {
    if (!canEdit) return
    if (!confirm(`Xóa ảnh #${item.id}: ${item.title}?`)) return
    await deleteMediaApi(item.id)
    await loadImages()
  }

  // ---- Videos CRUD ----
  const openCreateVideo = () => {
    setVidModal({ mode: 'create' })
    setVidDraft({ id: '', title: '', embedUrl: '' })
    setVidErrors({})
  }

  const openEditVideo = (item) => {
    setVidModal({ mode: 'edit', item })
    setVidDraft({ id: item.id || '', title: item.title || '', embedUrl: item.embedUrl || '' })
    setVidErrors({})
  }

  const closeVideoModal = () => {
    setVidModal(null)
    setVidErrors({})
  }

  const saveVideo = () => {
    if (!canEdit) return
    const v = validateVideo(vidDraft)
    setVidErrors(v)
    if (Object.keys(v).length) return

    if (vidModal?.mode === 'edit') {
      setVideosAll((prev) => prev.map((v) => v.id === vidModal.item.id ? { ...v, title: vidDraft.title, embedUrl: vidDraft.embedUrl } : v))
    } else {
      const newId = vidDraft.id?.trim() || `v${Date.now()}`
      setVideosAll((prev) => [...prev, { id: newId, title: vidDraft.title, embedUrl: vidDraft.embedUrl }])
    }
    closeVideoModal()
  }

  const removeVideo = (item) => {
    if (!canEdit) return
    if (!confirm(`Xóa video ${item.id}: ${item.title}?`)) return
    setVideosAll((prev) => prev.filter((v) => v.id !== item.id))
  }
  const openCreateTopic = () => {
    setTopicModal({ mode: 'create' })
    setTopicDraft({ id: '', name: '' })
    setTopicErrors({})
  }

  const openEditTopic = (item) => {
    setTopicModal({ mode: 'edit', item })
    setTopicDraft({ id: item.id || '', name: item.name || '' })
    setTopicErrors({})
  }

  const openDeleteTopic = (item) => {
    setTopicModal({ mode: 'delete', item })
    setDeleteMode('move')
    const fallback = topics.find((t) => t.id !== item.id)?.id || ''
    setMoveToTopicId(fallback)
  }

  const closeTopicModal = () => {
    setTopicModal(null)
    setTopicErrors({})
  }

  const saveTopic = () => {
    if (!canEdit) return

    const e = {}
    if (!String(topicDraft.id || '').trim()) e.id = 'Bắt buộc'
    if (!String(topicDraft.name || '').trim()) e.name = 'Bắt buộc'
    setTopicErrors(e)
    if (Object.keys(e).length) return

    try {
      if (topicModal?.mode === 'edit') {
        const oldId = topicModal.item.id
        const newId = topicDraft.id.trim()
        setTopics((prev) => prev.map((t) => t.id === oldId ? { id: newId, name: topicDraft.name.trim() } : t))
      } else {
        const newId = topicDraft.id.trim()
        if (topics.some((t) => t.id === newId)) throw new Error('Topic ID đã tồn tại')
        setTopics((prev) => [...prev, { id: newId, name: topicDraft.name.trim() }])
      }
      closeTopicModal()
    } catch (err) {
      alert(err?.message || String(err))
    }
  }

  const confirmDeleteTopic = () => {
    if (!canEdit) return
    const item = topicModal?.item
    if (!item) return

    try {
      setTopics((prev) => prev.filter((t) => t.id !== item.id))
      closeTopicModal()
    } catch (err) {
      alert(err?.message || String(err))
    }
  }
  return (
    <>
      <PageHeader
        title="Thư viện"
        subtitle="Quản trị chủ đề, ảnh và video — dữ liệu lưu localStorage và hiển thị sang phía người dùng (/thu-vien)."
        actions={
          <>
            {activeTab === 'images' ? (
              <button className="btn btn-primary btn-sm" type="button" onClick={openCreateImage} disabled={!canEdit}>
                + Thêm ảnh
              </button>
            ) : null}
            {activeTab === 'videos' ? (
              <button className="btn btn-primary btn-sm" type="button" onClick={openCreateVideo} disabled={!canEdit}>
                + Thêm video
              </button>
            ) : null}
          </>
        }
      />

      <div className="card mb-3">
        <div className="card-body">
          <ul className="nav nav-pills gap-2">
            {[
              { k: 'images', t: 'Ảnh' },
              { k: 'videos', t: 'Video' },
              { k: 'topics', t: 'Chủ đề' },
            ].map((x) => (
              <li className="nav-item" key={x.k}>
                <button
                  type="button"
                  className={`btn btn-sm ${activeTab === x.k ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setActiveTab(x.k)}
                >
                  {x.t}
                </button>
              </li>
            ))}
          </ul>

          {activeTab === 'images' ? (
            <>
              <hr />
              <div className="row g-2 align-items-end">
                <div className="col-12 col-md-6">
                  <label className="form-label mb-1">Tìm kiếm ảnh</label>
                  <input className="form-control" value={q} onChange={(e) => setQ(e.target.value)} placeholder="tiêu đề / url..." />
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label mb-1">Chủ đề</label>
                  <select className="form-select" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                    <option value="all">Tất cả</option>
                    {topics.map((t) => (
                      <option value={t.id} key={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-md-3">
                  <button
                    className="btn btn-outline-secondary w-100"
                    type="button"
                    onClick={() => {
                      setQ('')
                      setTopicId('all')
                      setPage(1)
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                <div className="small text-muted">
                  Hiển thị: <b>{showingText}</b>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <div className="small text-muted">Page size</div>
                  <select className="form-select form-select-sm" style={{ width: 110 }} value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                    <option value={6}>6</option>
                    <option value={9}>9</option>
                    <option value={12}>12</option>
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
            </>
          ) : null}
        </div>
      </div>

      {/* TAB: IMAGES */}
      {activeTab === 'images' ? (
        <div className="row g-3">
          {pagedImages.map((x) => (
            <div className="col-12 col-md-6 col-lg-4" key={x.id}>
              <div className="card shadow-sm h-100">
                <div className="ratio ratio-4x3">
                  <img src={x.url} alt={x.title} className="w-100 h-100 object-fit-cover" />
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between gap-2">
                    <div>
                      <div className="fw-semibold">{x.title}</div>
                      <div className="small text-muted">
                        #{x.id} • {topicName(x.topicId)}
                      </div>
                    </div>
                    <div className="btn-group">
                      <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => openEditImage(x)} disabled={!canEdit}>
                        Sửa
                      </button>
                      <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => removeImage(x)} disabled={!canEdit}>
                        Xóa
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 small text-muted text-truncate" title={x.url}>
                    {x.url}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredImages.length === 0 ? (
            <div className="col-12">
              <div className="alert alert-warning mb-0">Không có ảnh phù hợp.</div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB: VIDEOS */}
      {activeTab === 'videos' ? (
        <div className="row g-3">
          {videosAll.map((v) => (
            <div className="col-12 col-lg-6" key={v.id}>
              <div className="card shadow-sm">
                <div className="ratio ratio-16x9 bg-light">
                  {v.embedUrl ? (
                    <iframe
                      src={v.embedUrl}
                      title={v.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="d-flex align-items-center justify-content-center text-muted">No embedUrl</div>
                  )}
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <div className="fw-semibold">{v.title}</div>
                      <div className="small text-muted">{v.id}</div>
                    </div>
                    <div className="btn-group">
                      <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => openEditVideo(v)} disabled={!canEdit}>
                        Sửa
                      </button>
                      <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => removeVideo(v)} disabled={!canEdit}>
                        Xóa
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 small text-muted text-truncate" title={v.embedUrl}>
                    {v.embedUrl}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {videosAll.length === 0 ? (
            <div className="col-12">
              <div className="alert alert-warning mb-0">Chưa có video.</div>
            </div>
          ) : null}
        </div>
      ) : null}

{activeTab === 'topics' ? (
  <div className="card">
    <div className="card-body">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <div>
          <div className="fw-semibold">Chủ đề</div>
          <div className="small text-muted">
            Bạn có thể đổi <b>topicId</b>. Hệ thống sẽ tự động migrate ảnh sang topicId mới.
          </div>
        </div>

        <button className="btn btn-primary btn-sm" type="button" onClick={openCreateTopic} disabled={!canEdit}>
          + Thêm chủ đề
        </button>
      </div>

      <div className="table-responsive">
        <table className="table mb-0 align-middle">
          <thead className="table-light">
            <tr>
              <th style={{ width: 220 }}>Topic ID</th>
              <th>Tên chủ đề</th>
              <th style={{ width: 140 }} className="text-end">
                Ảnh
              </th>
              <th style={{ width: 200 }}></th>
            </tr>
          </thead>
          <tbody>
            {topics.map((t) => {
              const count = imagesAll.filter((img) => String(img.topicId) === String(t.id)).length
              return (
                <tr key={t.id}>
                  <td className="text-muted">{t.id}</td>
                  <td className="fw-semibold">{t.name}</td>
                  <td className="text-end">{count}</td>
                  <td className="text-end">
                    <div className="btn-group">
                      <button className="btn btn-outline-primary btn-sm" type="button" onClick={() => openEditTopic(t)} disabled={!canEdit}>
                        Sửa
                      </button>
                      <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => openDeleteTopic(t)} disabled={!canEdit}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {topics.length === 0 ? (
              <tr>
                <td colSpan={4}>
                  <div className="p-3 text-muted">Chưa có chủ đề.</div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  </div>
) : null}

      {/* IMAGE MODAL */}
      {imgModal ? (
        <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{imgModal.mode === 'edit' ? 'Sửa ảnh' : 'Thêm ảnh'}</h5>
                <button type="button" className="btn-close" onClick={closeImageModal} />
              </div>
              <div className="modal-body">
                <div className="mb-2">
                  <label className="form-label mb-1">Tiêu đề</label>
                  <input
                    className={`form-control ${imgErrors.title ? 'is-invalid' : ''}`}
                    value={imgDraft.title}
                    onChange={(e) => setImgDraft((p) => ({ ...p, title: e.target.value }))}
                  />
                  {imgErrors.title ? <div className="invalid-feedback">{imgErrors.title}</div> : null}
                </div>

                <div className="mb-2">
                  <label className="form-label mb-1">Chủ đề</label>
                  <select
                    className={`form-select ${imgErrors.topicId ? 'is-invalid' : ''}`}
                    value={imgDraft.topicId}
                    onChange={(e) => setImgDraft((p) => ({ ...p, topicId: e.target.value }))}
                  >
                    <option value="">-- Chọn --</option>
                    {topics.map((t) => (
                      <option value={t.id} key={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  {imgErrors.topicId ? <div className="invalid-feedback">{imgErrors.topicId}</div> : null}
                </div>

                <div className="mb-2">
                  <label className="form-label mb-1">Image URL</label>
                  <input
                    className={`form-control ${imgErrors.url ? 'is-invalid' : ''}`}
                    value={imgDraft.url}
                    onChange={(e) => setImgDraft((p) => ({ ...p, url: e.target.value }))}
                    placeholder="https://..."
                  />
                  {imgErrors.url ? <div className="invalid-feedback">{imgErrors.url}</div> : null}
                  <div className="form-text">Dán link ảnh (picsum, imgur, CDN...).</div>
                </div>

                {imgDraft.url ? (
                  <div className="border rounded-3 p-2 bg-light">
                    <div className="small text-muted mb-1">Preview</div>
                    <img src={imgDraft.url} alt="preview" className="img-fluid rounded" />
                  </div>
                ) : null}

                {!canEdit ? <div className="alert alert-warning small mt-3 mb-0">Bạn không có quyền chỉnh sửa.</div> : null}
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline-secondary" type="button" onClick={closeImageModal}>
                  Hủy
                </button>
                <button className="btn btn-primary" type="button" onClick={saveImage} disabled={!canEdit}>
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* VIDEO MODAL */}
      {vidModal ? (
        <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{vidModal.mode === 'edit' ? 'Sửa video' : 'Thêm video'}</h5>
                <button type="button" className="btn-close" onClick={closeVideoModal} />
              </div>
              <div className="modal-body">
                {vidModal.mode === 'create' ? (
                  <div className="mb-2">
                    <label className="form-label mb-1">Video ID (optional)</label>
                    <input className="form-control" value={vidDraft.id} onChange={(e) => setVidDraft((p) => ({ ...p, id: e.target.value }))} />
                    <div className="form-text">Bỏ trống để hệ thống tự tạo ID.</div>
                  </div>
                ) : null}

                <div className="mb-2">
                  <label className="form-label mb-1">Tiêu đề</label>
                  <input
                    className={`form-control ${vidErrors.title ? 'is-invalid' : ''}`}
                    value={vidDraft.title}
                    onChange={(e) => setVidDraft((p) => ({ ...p, title: e.target.value }))}
                  />
                  {vidErrors.title ? <div className="invalid-feedback">{vidErrors.title}</div> : null}
                </div>

                <div className="mb-2">
                  <label className="form-label mb-1">Embed URL</label>
                  <input
                    className={`form-control ${vidErrors.embedUrl ? 'is-invalid' : ''}`}
                    value={vidDraft.embedUrl}
                    onChange={(e) => setVidDraft((p) => ({ ...p, embedUrl: e.target.value }))}
                    placeholder="https://www.youtube.com/embed/..."
                  />
                  {vidErrors.embedUrl ? <div className="invalid-feedback">{vidErrors.embedUrl}</div> : null}
                  <div className="form-text">Nên dùng dạng YouTube embed: https://www.youtube.com/embed/&lt;id&gt;</div>
                </div>

                {vidDraft.embedUrl ? (
                  <div className="border rounded-3 overflow-hidden">
                    <div className="ratio ratio-16x9">
                      <iframe
                        src={vidDraft.embedUrl}
                        title="preview"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                ) : null}

                {!canEdit ? <div className="alert alert-warning small mt-3 mb-0">Bạn không có quyền chỉnh sửa.</div> : null}
              </div>

              <div className="modal-footer">
                <button className="btn btn-outline-secondary" type="button" onClick={closeVideoModal}>
                  Hủy
                </button>
                <button className="btn btn-primary" type="button" onClick={saveVideo} disabled={!canEdit}>
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {/* TOPIC MODAL */}
{topicModal && topicModal.mode !== 'delete' ? (
  <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} role="dialog" aria-modal="true">
    <div className="modal-dialog modal-dialog-centered">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">{topicModal.mode === 'edit' ? 'Sửa chủ đề' : 'Thêm chủ đề'}</h5>
          <button type="button" className="btn-close" onClick={closeTopicModal} />
        </div>
        <div className="modal-body">
          <div className="mb-2">
            <label className="form-label mb-1">Topic ID</label>
            <input
              className={`form-control ${topicErrors.id ? 'is-invalid' : ''}`}
              value={topicDraft.id}
              onChange={(e) => setTopicDraft((p) => ({ ...p, id: e.target.value }))}
              placeholder="vd: van-hoa"
            />
            {topicErrors.id ? <div className="invalid-feedback">{topicErrors.id}</div> : null}
            <div className="form-text">
              Đổi ID sẽ auto-migrate ảnh đang thuộc topic cũ sang ID mới.
            </div>
          </div>

          <div className="mb-2">
            <label className="form-label mb-1">Tên chủ đề</label>
            <input
              className={`form-control ${topicErrors.name ? 'is-invalid' : ''}`}
              value={topicDraft.name}
              onChange={(e) => setTopicDraft((p) => ({ ...p, name: e.target.value }))}
            />
            {topicErrors.name ? <div className="invalid-feedback">{topicErrors.name}</div> : null}
          </div>

          {!canEdit ? <div className="alert alert-warning small mt-3 mb-0">Bạn không có quyền chỉnh sửa.</div> : null}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline-secondary" type="button" onClick={closeTopicModal}>
            Hủy
          </button>
          <button className="btn btn-primary" type="button" onClick={saveTopic} disabled={!canEdit}>
            Lưu
          </button>
        </div>
      </div>
    </div>
  </div>
) : null}

{topicModal && topicModal.mode === 'delete' ? (
  <div className="modal fade show" style={{ display: 'block', background: 'rgba(0,0,0,.5)' }} role="dialog" aria-modal="true">
    <div className="modal-dialog modal-dialog-centered">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">Xóa chủ đề</h5>
          <button type="button" className="btn-close" onClick={closeTopicModal} />
        </div>
        <div className="modal-body">
          <div className="mb-2">
            Bạn đang xóa chủ đề: <b>{topicModal.item?.name}</b> (<span className="text-muted">{topicModal.item?.id}</span>)
          </div>

          <div className="mb-2">
            <label className="form-label mb-1">Xử lý ảnh thuộc chủ đề này</label>
            <select className="form-select" value={deleteMode} onChange={(e) => setDeleteMode(e.target.value)}>
              <option value="move">Chuyển ảnh sang chủ đề khác</option>
              <option value="delete">Xóa toàn bộ ảnh thuộc chủ đề</option>
            </select>
          </div>

          {deleteMode === 'move' ? (
            <div className="mb-2">
              <label className="form-label mb-1">Chuyển sang chủ đề</label>
              <select className="form-select" value={moveToTopicId} onChange={(e) => setMoveToTopicId(e.target.value)}>
                {topics
                  .filter((t) => t.id !== topicModal.item?.id)
                  .map((t) => (
                    <option value={t.id} key={t.id}>
                      {t.name} ({t.id})
                    </option>
                  ))}
              </select>
              <div className="form-text">Bắt buộc chọn 1 chủ đề đích.</div>
            </div>
          ) : (
            <div className="alert alert-warning small mb-0">
              Toàn bộ ảnh đang thuộc topic này sẽ bị xóa.
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline-secondary" type="button" onClick={closeTopicModal}>
            Hủy
          </button>
          <button className="btn btn-danger" type="button" onClick={confirmDeleteTopic} disabled={!canEdit}>
            Xóa
          </button>
        </div>
      </div>
    </div>
  </div>
) : null}
    </>
  )
}