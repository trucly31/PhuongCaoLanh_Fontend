import { Outlet } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar.jsx'
import AdminTopbar from '../components/AdminTopbar.jsx'

export default function AdminLayout() {
  return (
    <div className="bg-light min-vh-100">
      <div className="container-fluid">
        <div className="row">
          <aside className="col-12 col-lg-2 p-0">
            <AdminSidebar />
          </aside>

          <div className="col-12 col-lg-10 p-0">
            <AdminTopbar />
            <main className="p-3 p-lg-4">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}