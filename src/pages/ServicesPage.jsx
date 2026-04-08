import { useEffect, useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import useSeo from '../hooks/useSeo.js'
import { listPublicServices, createPublicApplication, getPublicApplicationStatus } from '../storage/publicDb.js'

function validate(form) {
  const e = {}
  if (!form.fullName.trim())                                   e.fullName = 'Vui lòng nhập họ tên'
  if (!form.phone.trim() || !/^\d{9,11}$/.test(form.phone))   e.phone    = 'Số điện thoại không hợp lệ (9–11 số)'
  if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email    = 'Email không hợp lệ'
  if (!form.serviceId)                                          e.serviceId = 'Vui lòng chọn thủ tục'
  if (!form.note.trim())                                        e.note     = 'Vui lòng nhập nội dung'
  return e
}

function statusBadge(s) {
  const map = {
    Submitted:      { label: 'Đã tiếp nhận', cls: 'primary',   desc: 'Hồ sơ đã được tiếp nhận, sẽ xử lý theo quy trình.' },
    Processing:     { label: 'Đang xử lý',   cls: 'warning',   desc: 'Hồ sơ đang được xem xét và xử lý.' },
    AdditionalInfo: { label: 'Cần bổ sung',  cls: 'info',      desc: 'Cán bộ yêu cầu bổ sung hồ sơ.' },
    Approved:       { label: 'Đã duyệt',     cls: 'success',   desc: 'Hồ sơ đã được duyệt, chờ hoàn thành.' },
    Rejected:       { label: 'Từ chối',      cls: 'danger',    desc: 'Hồ sơ bị từ chối. Vui lòng liên hệ phường.' },
    Completed:      { label: 'Hoàn thành',   cls: 'success',   desc: 'Hồ sơ đã giải quyết xong.' },
  }
  return map[String(s)] ?? { label: s || 'Không xác định', cls: 'secondary', desc: '' }
}

export default function ServicesPage() {
  useSeo({
    title: 'Dịch vụ hành chính công | Phường Cao Lãnh — Đồng Tháp',
    description: 'Danh sách thủ tục hành chính, nộp hồ sơ trực tuyến và tra cứu trạng thái xử lý tại Phường Cao Lãnh.',
    canonicalPath: '/dich-vu-hanh-chinh',
  })

  const [services, setServices]     = useState([])
  const [loadingSvc, setLoadingSvc] = useState(true)
  const [q, setQ]                   = useState('')
  const [activeId, setActiveId]     = useState('')

  // Form nộp hồ sơ
  const [form, setForm]             = useState({ fullName: '', phone: '', email: '', serviceId: '', note: '' })
  const [errors, setErrors]         = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted]   = useState(null) // { trackingCode }

  // Form tra cứu
  const [trackCode, setTrackCode]   = useState('')
  const [trackEmail, setTrackEmail] = useState('')
  const [tracking, setTracking]     = useState(null)
  const [tracking2, setTracking2]   = useState(null) // badge info
  const [trackLoading, setTrackLoading] = useState(false)
  const [trackError, setTrackError] = useState('')

  useEffect(() => {
    listPublicServices()
      .then(list => {
        setServices(list)
        if (list.length) setActiveId(String(list[0].id))
      })
      .finally(() => setLoadingSvc(false))
  }, [])

  const filtered = useMemo(() => {
    const q2 = q.trim().toLowerCase()
    return q2
      ? services.filter(s => s.name.toLowerCase().includes(q2) || String(s.id).toLowerCase().includes(q2))
      : services
  }, [q, services])

  const activeService = useMemo(() => services.find(s => String(s.id) === String(activeId)), [services, activeId])

  const upd = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const onSubmit = async e => {
    e.preventDefault()
    const v = validate(form)
    setErrors(v)
    if (Object.keys(v).length) return
    setSubmitting(true)
    try {
      const result = await createPublicApplication({ ...form })
      setSubmitted({ trackingCode: result.trackingCode || result.id })
      setForm({ fullName: '', phone: '', email: '', serviceId: '', note: '' })
      setErrors({})
    } catch (err) {
      setErrors({ _api: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  const onTrack = async () => {
    if (!trackCode.trim() || !trackEmail.trim()) {
      setTrackError('Vui lòng nhập mã hồ sơ và email để tra cứu.')
      return
    }
    setTrackLoading(true)
    setTrackError('')
    try {
      const result = await getPublicApplicationStatus(trackCode.trim(), trackEmail.trim())
      if (!result) {
        setTracking(null)
        setTrackError('Không tìm thấy hồ sơ. Kiểm tra lại mã và email.')
      } else {
        setTracking(result)
        setTracking2(statusBadge(result.status))
      }
    } catch {
      setTrackError('Lỗi kết nối. Vui lòng thử lại.')
    } finally {
      setTrackLoading(false)
    }
  }

  return (
    <div className="container app-section">
      <PageHeader
        title="Dịch vụ hành chính công"
        subtitle="Tra cứu thủ tục, nộp hồ sơ trực tuyến và theo dõi trạng thái xử lý"
      />

      <div className="row g-3">
        {/* TRÁI: Danh sách + Chi tiết thủ tục */}
        <div className="col-12 col-lg-7">
          <div className="card mb-3">
            <div className="card-body">
              <div className="fw-semibold text-dark mb-1">Danh sách thủ tục hành chính</div>
              <input className="form-control form-control-sm mb-3"
                placeholder="Tìm theo tên thủ tục..."
                value={q} onChange={e => setQ(e.target.value)} />

              {loadingSvc
                ? <div className="text-muted small">Đang tải...</div>
                : filtered.length === 0
                  ? <div className="alert alert-warning mb-0">Không tìm thấy thủ tục.</div>
                  : (
                    <div className="list-group">
                      {filtered.map(s => (
                        <button key={s.id} type="button"
                          className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${String(s.id) === String(activeId) ? 'active' : ''}`}
                          onClick={() => { setActiveId(String(s.id)); setForm(p => ({ ...p, serviceId: String(s.id) })) }}
                          style={String(s.id) === String(activeId) ? { background: '#006241', borderColor: '#006241' } : {}}
                        >
                          <span className="small">{s.name}</span>
                          <span className={`badge ${String(s.id) === String(activeId) ? 'bg-light text-success' : 'badge-soft'}`}>
                            {s.processingTime || 'Xem chi tiết'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )
              }
            </div>
          </div>

          {/* Chi tiết thủ tục đang chọn */}
          {activeService && (
            <div className="card">
              <div className="card-body">
                <h2 className="h6 text-success fw-bold mb-3">📋 {activeService.name}</h2>
                <div className="row g-2">
                  {[
                    { k: 'Mã thủ tục', v: activeService.id },
                    { k: 'Thời gian xử lý', v: activeService.processingTime },
                    { k: 'Phí', v: activeService.fee },
                    { k: 'Hình thức', v: activeService.level },
                  ].filter(x => x.v).map(x => (
                    <div className="col-12 col-sm-6" key={x.k}>
                      <div className="p-2 border rounded-2 bg-light">
                        <div className="text-muted" style={{ fontSize: 11 }}>{x.k}</div>
                        <div className="small fw-semibold">{x.v}</div>
                      </div>
                    </div>
                  ))}

                  {activeService.description && (
                    <div className="col-12">
                      <div className="p-2 border rounded-2 small text-body-secondary">{activeService.description}</div>
                    </div>
                  )}

                  {(activeService.requiredDocs || activeService.requirements) && (
                    <div className="col-12">
                      <div className="p-2 border rounded-2">
                        <div className="text-muted small mb-1 fw-semibold">📎 Giấy tờ cần chuẩn bị:</div>
                        {activeService.requiredDocs
                          ? <ul className="mb-0 small">{activeService.requiredDocs.map(d => <li key={d}>{d}</li>)}</ul>
                          : <p className="mb-0 small">{activeService.requirements}</p>
                        }
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* PHẢI: Nộp hồ sơ + Tra cứu */}
        <div className="col-12 col-lg-5">
          {/* Form nộp hồ sơ */}
          <div className="card mb-3">
            <div className="card-body">
              <div className="fw-semibold text-dark mb-1">📤 Nộp hồ sơ trực tuyến</div>
              <div className="text-muted small mb-3">Điền đầy đủ thông tin để gửi hồ sơ</div>

              {submitted && (
                <div className="alert alert-success small">
                  ✅ Nộp hồ sơ thành công!<br />
                  Mã tra cứu: <strong className="user-select-all">{submitted.trackingCode}</strong><br />
                  <span className="text-muted">Lưu lại mã này để tra cứu trạng thái bên dưới.</span>
                </div>
              )}

              {errors._api && <div className="alert alert-danger small">{errors._api}</div>}

              <form onSubmit={onSubmit} noValidate>
                {[
                  { key: 'fullName', label: 'Họ và tên *', type: 'text',  placeholder: 'Nguyễn Văn A' },
                  { key: 'phone',    label: 'Điện thoại *', type: 'tel',   placeholder: '0987654321' },
                  { key: 'email',    label: 'Email *',       type: 'email', placeholder: 'email@example.com' },
                ].map(({ key, label, type, placeholder }) => (
                  <div className="mb-2" key={key}>
                    <label className="form-label mb-1 small">{label}</label>
                    <input type={type} className={`form-control form-control-sm ${errors[key] ? 'is-invalid' : ''}`}
                      placeholder={placeholder} value={form[key]} onChange={upd(key)} />
                    {errors[key] && <div className="invalid-feedback">{errors[key]}</div>}
                  </div>
                ))}

                <div className="mb-2">
                  <label className="form-label mb-1 small">Thủ tục hành chính *</label>
                  <select className={`form-select form-select-sm ${errors.serviceId ? 'is-invalid' : ''}`}
                    value={form.serviceId} onChange={upd('serviceId')}>
                    <option value="">-- Chọn thủ tục --</option>
                    {services.map(s => <option value={s.id} key={s.id}>{s.name}</option>)}
                  </select>
                  {errors.serviceId && <div className="invalid-feedback">{errors.serviceId}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label mb-1 small">Nội dung / Ghi chú *</label>
                  <textarea className={`form-control form-control-sm ${errors.note ? 'is-invalid' : ''}`}
                    rows={3} placeholder="Mô tả yêu cầu, thông tin bổ sung..."
                    value={form.note} onChange={upd('note')} />
                  {errors.note && <div className="invalid-feedback">{errors.note}</div>}
                </div>

                <button className="btn btn-success w-100" type="submit" disabled={submitting}>
                  {submitting ? '⏳ Đang gửi...' : '📤 Gửi hồ sơ'}
                </button>
              </form>
            </div>
          </div>

          {/* Tra cứu trạng thái */}
          <div className="card">
            <div className="card-body">
              <div className="fw-semibold text-dark mb-1">🔍 Tra cứu trạng thái hồ sơ</div>
              <div className="text-muted small mb-3">Nhập mã và email đã dùng khi nộp hồ sơ</div>

              <div className="mb-2">
                <input className="form-control form-control-sm" placeholder="Mã hồ sơ (VD: HS260401001)"
                  value={trackCode} onChange={e => { setTrackCode(e.target.value); setTracking(null); setTrackError('') }} />
              </div>
              <div className="mb-2">
                <input className="form-control form-control-sm" type="email" placeholder="Email đã đăng ký"
                  value={trackEmail} onChange={e => { setTrackEmail(e.target.value); setTracking(null); setTrackError('') }} />
              </div>

              {trackError && <div className="alert alert-warning small py-2">{trackError}</div>}

              <button className="btn btn-outline-success w-100 btn-sm" type="button"
                onClick={onTrack} disabled={trackLoading}>
                {trackLoading ? '⏳ Đang tra cứu...' : '🔍 Tra cứu'}
              </button>

              {tracking && tracking2 && (
                <div className={`alert alert-${tracking2.cls} small mt-3 mb-0`}>
                  <div><strong>Mã hồ sơ:</strong> {tracking.trackingCode}</div>
                  <div><strong>Thủ tục:</strong> {tracking.serviceName}</div>
                  <div><strong>Người nộp:</strong> {tracking.applicantName}</div>
                  <div className="mt-1">
                    <strong>Trạng thái:</strong>{' '}
                    <span className={`badge text-bg-${tracking2.cls}`}>{tracking2.label}</span>
                  </div>
                  {tracking.adminNote && <div className="mt-1 text-muted">Ghi chú: {tracking.adminNote}</div>}
                  <div className="mt-1 text-muted small">{tracking2.desc}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
