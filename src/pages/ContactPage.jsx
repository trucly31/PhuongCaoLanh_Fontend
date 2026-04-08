import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import useSeo from '../hooks/useSeo.js'
import { sendFeedbackApi } from '../api/feedbackApi.js'

function validate(form) {
  const e = {}
  if (!form.senderName.trim())                                    e.senderName = 'Vui lòng nhập họ tên'
  if (!form.senderPhone.trim() || !/^\d{9,11}$/.test(form.senderPhone)) e.senderPhone = 'Số điện thoại không hợp lệ'
  if (!form.senderEmail.trim() || !/\S+@\S+\.\S+/.test(form.senderEmail)) e.senderEmail = 'Email không hợp lệ'
  if (!form.subject.trim())                                       e.subject  = 'Vui lòng nhập tiêu đề'
  if (!form.content.trim())                                       e.content  = 'Vui lòng nhập nội dung'
  return e
}

export default function ContactPage() {
  useSeo({
    title: 'Liên hệ — Phản ánh kiến nghị | Phường Cao Lãnh',
    description: 'Thông tin liên hệ UBND Phường Cao Lãnh và kênh gửi phản ánh kiến nghị trực tuyến.',
    canonicalPath: '/lien-he',
  })

  const [form, setForm] = useState({ senderName: '', senderPhone: '', senderEmail: '', subject: '', content: '', type: 'Feedback' })
  const [errors, setErrors]     = useState({})
  const [sending, setSending]   = useState(false)
  const [sent, setSent]         = useState(false)
  const [apiError, setApiError] = useState('')

  const upd = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const onSubmit = async e => {
    e.preventDefault()
    const v = validate(form)
    setErrors(v)
    if (Object.keys(v).length) return
    setSending(true)
    setApiError('')
    try {
      await sendFeedbackApi(form)
      setSent(true)
      setForm({ senderName: '', senderPhone: '', senderEmail: '', subject: '', content: '', type: 'Feedback' })
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSending(false)
    }
  }

  const contacts = [
    { label: 'Địa chỉ',       value: '79 Nguyễn Huệ, Phường Cao Lãnh, TP. Cao Lãnh, Đồng Tháp', icon: '📍' },
    { label: 'Điện thoại',    value: '(0277) 385 1234', icon: '📞' },
    { label: 'Fax',           value: '(0277) 385 1235', icon: '📠' },
    { label: 'Email',         value: 'ubnd.phuongcaolanh@dongthap.gov.vn', icon: '✉️' },
    { label: 'Giờ làm việc',  value: 'T2–T6: 07:30–11:30 | 13:30–17:00', icon: '🕐' },
    { label: 'Tiếp công dân', value: 'Thứ Năm tuần 2 và tuần 4 hằng tháng', icon: '👥' },
  ]

  return (
    <div className="container py-4">
      <PageHeader
        title="Liên hệ & Phản ánh kiến nghị"
        subtitle="Thông tin liên hệ UBND Phường Cao Lãnh và kênh tiếp nhận phản ánh của nhân dân"
      />

      <div className="row g-4">
        {/* CỘT TRÁI — Thông tin + bản đồ */}
        <div className="col-12 col-lg-5">
          <div className="card mb-3">
            <div className="card-body">
              <div className="fw-semibold mb-3 text-dark">📋 Thông tin liên hệ</div>
              <ul className="list-unstyled mb-0">
                {contacts.map(c => (
                  <li key={c.label} className="d-flex gap-2 mb-2 pb-2 border-bottom">
                    <span style={{ fontSize: 18, flexShrink: 0 }}>{c.icon}</span>
                    <div>
                      <div className="small text-muted">{c.label}</div>
                      <div className="small fw-semibold text-dark">{c.value}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card">
            <div className="card-body p-2">
              <div className="fw-semibold mb-2 text-dark px-2 pt-1">🗺️ Bản đồ</div>
              <div className="ratio ratio-4x3 rounded-2 overflow-hidden">
                <iframe
                  title="Bản đồ UBND Phường Cao Lãnh"
                  src="https://maps.google.com/maps?q=Cao+Lanh+City,+Dong+Thap,+Vietnam&output=embed&z=15"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{ border: 0 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI — Form */}
        <div className="col-12 col-lg-7">
          <div className="card">
            <div className="card-body">
              <div className="fw-semibold mb-3 text-dark">📝 Gửi phản ánh / kiến nghị</div>

              {sent && (
                <div className="alert alert-success">
                  ✅ Gửi thành công! Chúng tôi sẽ phản hồi trong vòng <strong>3–5 ngày làm việc</strong>.
                  <button type="button" className="btn btn-sm btn-outline-success ms-3"
                    onClick={() => setSent(false)}>Gửi thêm</button>
                </div>
              )}

              {apiError && <div className="alert alert-danger small">{apiError}</div>}

              {!sent && (
                <form onSubmit={onSubmit} noValidate>
                  <div className="row g-2 mb-2">
                    {[
                      { key: 'senderName',  label: 'Họ và tên *',       type: 'text',  placeholder: 'Nguyễn Văn A',      col: 12 },
                      { key: 'senderPhone', label: 'Số điện thoại *',   type: 'tel',   placeholder: '0901234567',         col: 6  },
                      { key: 'senderEmail', label: 'Email *',            type: 'email', placeholder: 'email@example.com', col: 6  },
                    ].map(({ key, label, type, placeholder, col }) => (
                      <div className={`col-${col}`} key={key}>
                        <label className="form-label mb-1 small">{label}</label>
                        <input type={type}
                          className={`form-control form-control-sm ${errors[key] ? 'is-invalid' : ''}`}
                          placeholder={placeholder} value={form[key]} onChange={upd(key)} />
                        {errors[key] && <div className="invalid-feedback">{errors[key]}</div>}
                      </div>
                    ))}
                  </div>

                  <div className="mb-2">
                    <label className="form-label mb-1 small">Loại phản ánh</label>
                    <select className="form-select form-select-sm" value={form.type} onChange={upd('type')}>
                      <option value="Feedback">Phản ánh</option>
                      <option value="Complaint">Kiến nghị</option>
                      <option value="Suggestion">Đề xuất</option>
                      <option value="Inquiry">Hỏi đáp</option>
                    </select>
                  </div>

                  <div className="mb-2">
                    <label className="form-label mb-1 small">Tiêu đề *</label>
                    <input className={`form-control form-control-sm ${errors.subject ? 'is-invalid' : ''}`}
                      placeholder="Tóm tắt vấn đề phản ánh" value={form.subject} onChange={upd('subject')} />
                    {errors.subject && <div className="invalid-feedback">{errors.subject}</div>}
                  </div>

                  <div className="mb-3">
                    <label className="form-label mb-1 small">Nội dung chi tiết *</label>
                    <textarea className={`form-control form-control-sm ${errors.content ? 'is-invalid' : ''}`}
                      rows={5} placeholder="Mô tả chi tiết vấn đề, địa điểm xảy ra (nếu có)..."
                      value={form.content} onChange={upd('content')} />
                    {errors.content && <div className="invalid-feedback">{errors.content}</div>}
                  </div>

                  <button className="btn btn-success w-100" type="submit" disabled={sending}>
                    {sending ? '⏳ Đang gửi...' : '📤 Gửi phản ánh'}
                  </button>
                </form>
              )}

              <div className="alert alert-light border mt-3 mb-0 small">
                <strong>Lưu ý:</strong> Phản ánh sẽ được tiếp nhận và xử lý đúng quy trình.
                Hotline: <strong>(0277) 385 1234</strong>.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
