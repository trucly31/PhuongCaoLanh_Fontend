import { Link } from 'react-router-dom'
import { formatDate } from '../utils/formatDate.js'
import { categories } from '../mock/categories.js'

export default function NewsCard({ item, categoryName }) {
  const cat = categoryName || categories.find((c) => c.id === item.categoryId)?.name || 'Tin tức'
  return (
    <div className="card h-100" style={{ transition: 'transform 0.15s, box-shadow 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,98,65,0.14)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '' }}
    >
      <div className="ratio ratio-16x9">
        <img src={item.imageUrl} className="card-img-top" alt={item.title}
          style={{ objectFit: 'cover' }} loading="lazy" />
      </div>

      <div className="card-body d-flex flex-column">
        <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
          <span className="badge badge-soft">{cat}</span>
          <span className="text-muted small">{formatDate(item.createdAt)}</span>
        </div>

        <h3 className="h6 text-dark mb-2" style={{ lineHeight: 1.45 }}>{item.title}</h3>
        <p className="text-muted-2 small flex-grow-1 mb-3"
          style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {item.summary}
        </p>

        <Link className="btn btn-outline-success btn-sm w-100" to={`/tin-tuc/${item.slug}`}>
          Xem chi tiết →
        </Link>
      </div>
    </div>
  )
}
