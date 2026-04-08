import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader.jsx'
import DashboardTrafficChart from '../components/DashboardTrafficChart.jsx'
import { fetchDashboardStats, fetchArticlesByMonth, fetchAuditLogs } from '../../api/dashboardApi.js'

function StatCard({ title, value, tone, loading }) {
  return (
    <div className="card">
      <div className="card-body">
        <div className="text-muted small">{title}</div>
        {loading
          ? <div className="skeleton rounded mt-1" style={{ height: 32, width: 60 }} />
          : <div className={`h3 mb-0 text-${tone}`}>{value ?? '—'}</div>
        }
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats]     = useState(null)
  const [chart, setChart]     = useState({ labels: [], data: [] })
  const [logs, setLogs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    Promise.all([
      fetchDashboardStats(),
      fetchArticlesByMonth(),
      fetchAuditLogs({ pageSize: 8 }),
    ]).then(([s, monthly, logsData]) => {
      setStats(s)
      setChart({
        labels: monthly.map(x => x.label ?? `T${x.month}`),
        data:   monthly.map(x => x.count),
      })
      setLogs(logsData.items ?? [])
    }).catch(err => {
      setError('Không thể tải dữ liệu dashboard: ' + err.message)
    }).finally(() => setLoading(false))
  }, [])

  const statCards = [
    { title: 'Tổng bài viết',       value: stats?.totalArticles,      tone: 'primary'   },
    { title: 'Bình luận chờ duyệt', value: stats?.pendingComments,    tone: 'warning'   },
    { title: 'Hồ sơ mới',           value: stats?.newApplications,    tone: 'success'   },
    { title: 'Người dùng',          value: stats?.totalUsers,         tone: 'secondary' },
  ]

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Tổng quan hoạt động hệ thống Phường Cao Lãnh" />

      {error && <div className="alert alert-danger small">{error}</div>}

      <div className="row g-3">
        {statCards.map(x => (
          <div className="col-12 col-md-6 col-xl-3" key={x.title}>
            <StatCard {...x} loading={loading} />
          </div>
        ))}

        {/* Biểu đồ bài viết theo tháng */}
        <div className="col-12 col-xl-8">
          <div className="card h-100">
            <div className="card-body">
              <div className="fw-semibold text-dark mb-2">📊 Bài viết theo tháng (12 tháng gần nhất)</div>
              {loading
                ? <div className="skeleton rounded" style={{ height: 180 }} />
                : <DashboardTrafficChart
                    labels={chart.labels}
                    series={{ label: 'Bài viết xuất bản', data: chart.data }}
                  />
              }
            </div>
          </div>
        </div>

        {/* Hoạt động gần đây */}
        <div className="col-12 col-xl-4">
          <div className="card h-100">
            <div className="card-body">
              <div className="fw-semibold text-dark mb-2">🔔 Hoạt động gần đây</div>
              {loading
                ? [1,2,3,4].map(i => <div key={i} className="skeleton rounded mb-2" style={{ height: 14 }} />)
                : logs.length === 0
                  ? <div className="small text-muted">Chưa có hoạt động.</div>
                  : (
                    <ul className="small mb-0 ps-0 list-unstyled">
                      {logs.map(log => (
                        <li key={log.id} className="mb-2 pb-2 border-bottom">
                          <span className="badge text-bg-secondary me-1" style={{ fontSize: 10 }}>
                            {log.action}
                          </span>
                          <span className="text-muted">{log.userName}</span>
                          {log.description && <div className="text-muted" style={{ fontSize: 11 }}>{log.description}</div>}
                        </li>
                      ))}
                    </ul>
                  )
              }
            </div>
          </div>
        </div>

        {/* Thông kê nhanh thêm */}
        {stats && (
          <div className="col-12">
            <div className="row g-2">
              {[
                { label: 'Bài viết đã xuất bản', value: stats.publishedArticles, to: '/admin/articles', color: 'success' },
                { label: 'Bài viết nháp',         value: stats.draftArticles,     to: '/admin/articles', color: 'secondary' },
                { label: 'Hồ sơ đang xử lý',      value: stats.processingApplications, to: '/admin/applications', color: 'warning' },
                { label: 'Phản ánh mới',           value: stats.newFeedbacks,      to: '/admin/audit-logs', color: 'info' },
                { label: 'Tổng hồ sơ',            value: stats.totalApplications, to: '/admin/applications', color: 'primary' },
                { label: 'Tổng media',             value: stats.totalMedia,        to: '/admin/gallery', color: 'secondary' },
              ].map(x => (
                <div className="col-6 col-md-4 col-lg-2" key={x.label}>
                  <Link to={x.to} className="card text-decoration-none d-block">
                    <div className="card-body p-2 text-center">
                      <div className={`h5 mb-0 text-${x.color}`}>{x.value}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{x.label}</div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
