export function formatDate(iso) {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  } catch {
    return iso
  }
}