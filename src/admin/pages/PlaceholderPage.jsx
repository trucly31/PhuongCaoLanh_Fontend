import PageHeader from '../../components/PageHeader.jsx'

export default function PlaceholderPage({ title }) {
  return (
    <>
      <PageHeader title={title} subtitle="Chưa triển khai (placeholder)" />
      <div className="card">
        <div className="card-body">
          <div className="alert alert-info mb-0 small">
            Trang <b>{title}</b> sẽ được làm tiếp: CRUD + tìm kiếm/lọc + phân quyền + mock dữ liệu.
          </div>
        </div>
      </div>
    </>
  )
}