function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

/**
 * Props:
 * - page: number (1-based)
 * - pageCount: number (>=1)
 * - onPageChange: (nextPage:number) => void
 * - size: 'sm' | 'md' | 'lg' (default 'sm')
 * - maxButtons: number (default 7)  // số nút trang tối đa hiển thị (có ...)
 */
export default function Pagination({
  page,
  pageCount,
  onPageChange,
  size = 'sm',
  maxButtons = 7,
}) {
  if (!pageCount || pageCount <= 1) return null

  const safePage = clamp(page, 1, pageCount)

  // hiển thị danh sách trang với dấu "..."
  // cố gắng giới hạn số phần tử ~ maxButtons
  const pages = []

  const add = (p) => pages.push(p)

  // trường hợp ít trang: show tất
  if (pageCount <= maxButtons) {
    for (let p = 1; p <= pageCount; p++) add(p)
  } else {
    // show: 1 ... (page-1 page page+1) ... last
    const showLeftDots = safePage > 4
    const showRightDots = safePage < pageCount - 3

    add(1)
    if (showLeftDots) add('...')

    const start = clamp(safePage - 1, 2, pageCount - 1)
    const end = clamp(safePage + 1, 2, pageCount - 1)

    for (let p = start; p <= end; p++) add(p)

    if (showRightDots) add('...')
    add(pageCount)

    // remove duplicates if any
    const unique = []
    for (const p of pages) {
      const last = unique[unique.length - 1]
      if (last === p) continue
      unique.push(p)
    }
    pages.length = 0
    pages.push(...unique)
  }

  const sizeClass = size === 'md' ? '' : size === 'lg' ? 'pagination-lg' : 'pagination-sm'

  return (
    <nav aria-label="Pagination">
      <ul className={`pagination ${sizeClass} mb-0`}>
        <li className={`page-item ${safePage <= 1 ? 'disabled' : ''}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(clamp(safePage - 1, 1, pageCount))}
            type="button"
          >
            Prev
          </button>
        </li>

        {pages.map((p, idx) =>
          p === '...' ? (
            <li className="page-item disabled" key={`dots-${idx}`}>
              <span className="page-link">…</span>
            </li>
          ) : (
            <li className={`page-item ${p === safePage ? 'active' : ''}`} key={p}>
              <button className="page-link" onClick={() => onPageChange(p)} type="button">
                {p}
              </button>
            </li>
          ),
        )}

        <li className={`page-item ${safePage >= pageCount ? 'disabled' : ''}`}>
          <button
            className="page-link"
            onClick={() => onPageChange(clamp(safePage + 1, 1, pageCount))}
            type="button"
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  )
}