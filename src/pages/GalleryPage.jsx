import { useEffect, useMemo, useState } from 'react'
import useSeo from '../hooks/useSeo.js'
import SectionTitle from '../components/SectionTitle.jsx'
import { mediaUrl } from '../api/mediaApi.js'
import { fetchMedia, fetchAlbums } from '../api/mediaApi.js'

export default function GalleryPage() {
  useSeo({
    title: 'Thư viện hình ảnh | Phường Cao Lãnh — TP. Cao Lãnh, Đồng Tháp',
    description: 'Thư viện hình ảnh hoạt động, sự kiện và sinh hoạt cộng đồng tại Phường Cao Lãnh, Đồng Tháp.',
    canonicalPath: '/thu-vien',
  })

  const [albums, setAlbums]       = useState([])
  const [images, setImages]       = useState([])
  const [activeAlbum, setActiveAlbum] = useState('')
  const [loading, setLoading]     = useState(true)
  const [activeImg, setActiveImg] = useState(null)

  useEffect(() => {
    fetchAlbums()
      .then(list => { setAlbums(list); setActiveAlbum(list[0] ?? '') })
      .catch(() => setAlbums([]))
  }, [])

  useEffect(() => {
    setLoading(true)
    fetchMedia({ pageSize: 50, mediaType: 0, album: activeAlbum || undefined })
      .then(data => setImages(data.items ?? []))
      .catch(() => setImages([]))
      .finally(() => setLoading(false))
  }, [activeAlbum])

  return (
    <div className="container py-4">
      <SectionTitle
        title="Thư viện hình ảnh"
        subtitle="Ảnh hoạt động, sự kiện và sinh hoạt cộng đồng tại Phường Cao Lãnh"
      />

      {/* Album tabs */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button type="button"
          className={`btn btn-sm ${activeAlbum === '' ? 'btn-success' : 'btn-outline-success'}`}
          onClick={() => setActiveAlbum('')}>
          Tất cả
        </button>
        {albums.map(a => (
          <button key={a} type="button"
            className={`btn btn-sm ${activeAlbum === a ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setActiveAlbum(a)}>
            {a}
          </button>
        ))}
      </div>

      {/* Grid ảnh */}
      <div className="row g-3">
        {loading
          ? [1,2,3,4,5,6].map(i => (
              <div className="col-12 col-sm-6 col-lg-4" key={i}>
                <div className="skeleton rounded-3" style={{ height: 200 }} />
              </div>
            ))
          : images.length === 0
            ? <div className="col-12"><div className="alert alert-info">Chưa có hình ảnh trong album này.</div></div>
            : images.map(img => (
                <div className="col-12 col-sm-6 col-lg-4" key={img.id}>
                  <div className="card h-100 shadow-sm" style={{ cursor: 'pointer' }}
                    onClick={() => setActiveImg(img)}>
                    <div className="ratio ratio-4x3">
                      <img
                        src={mediaUrl(img.fileUrl) || `https://picsum.photos/seed/cl-${img.id}/800/600`}
                        alt={img.title || img.fileName}
                        className="card-img-top"
                        style={{ objectFit: 'cover' }}
                        loading="lazy"
                        onError={e => { e.target.src = `https://picsum.photos/seed/cl-${img.id}/800/600` }}
                      />
                    </div>
                    <div className="card-body py-2">
                      <div className="small fw-semibold text-dark">{img.title || img.fileName}</div>
                      {img.description && <div className="small text-muted">{img.description}</div>}
                    </div>
                  </div>
                </div>
              ))
        }
      </div>

      {/* Lightbox modal */}
      {activeImg && (
        <div
          className="modal fade show"
          style={{ display: 'block', background: 'rgba(0,0,0,.75)' }}
          role="dialog"
          onClick={() => setActiveImg(null)}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={e => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header border-0">
                <h6 className="modal-title">{activeImg.title || activeImg.fileName}</h6>
                <button type="button" className="btn-close" onClick={() => setActiveImg(null)} />
              </div>
              <div className="modal-body text-center p-2">
                <img
                  src={mediaUrl(activeImg.fileUrl) || `https://picsum.photos/seed/cl-${activeImg.id}/1200/800`}
                  alt={activeImg.title}
                  className="img-fluid rounded"
                  style={{ maxHeight: '75vh' }}
                  onError={e => { e.target.src = `https://picsum.photos/seed/cl-${activeImg.id}/1200/800` }}
                />
                {activeImg.description && (
                  <p className="text-muted small mt-2 mb-0">{activeImg.description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
