import { Outlet } from 'react-router-dom'
import AppNavbar from '../components/AppNavbar.jsx'
import AppFooter from '../components/AppFooter.jsx'

export default function MainLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <AppNavbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  )
}