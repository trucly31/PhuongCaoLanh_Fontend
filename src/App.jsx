import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'

import HomePage from './pages/HomePage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import NewsListPage from './pages/NewsListPage.jsx'
import NewsDetailPage from './pages/NewsDetailPage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import GalleryPage from './pages/GalleryPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// ADMIN
import { AdminAuthProvider } from './admin/auth/AdminAuthContext.jsx'
import AdminGuard from './admin/auth/AdminGuard.jsx'
import AdminLayout from './admin/layouts/AdminLayout.jsx'
import AdminLoginPage from './admin/pages/AdminLoginPage.jsx'
import AdminDashboardPage from './admin/pages/AdminDashboardPage.jsx'
import AdminUsersPage from './admin/pages/AdminUsersPage.jsx'
import PlaceholderPage from './admin/pages/PlaceholderPage.jsx'
import AdminCategoriesPage from './admin/pages/AdminCategoriesPage.jsx'
import AdminArticlesPage from './admin/pages/AdminArticlesPage.jsx'
import AdminGalleryPage from './admin/pages/AdminGalleryPage.jsx'
import AdminCommentsPage from './admin/pages/AdminCommentsPage.jsx'
import AdminServicesPage from './admin/pages/AdminServicesPage.jsx'
import AdminApplicationsPage from './admin/pages/AdminApplicationsPage.jsx'
import AdminAuditLogsPage from './admin/pages/AdminAuditLogsPage.jsx'
export default function App() {
  return (
    <AdminAuthProvider>
      <Routes>
        {/* USER SITE */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/gioi-thieu" element={<AboutPage />} />
          <Route path="/tin-tuc" element={<NewsListPage />} />
          <Route path="/tin-tuc/:slug" element={<NewsDetailPage />} />
          <Route path="/dich-vu-hanh-chinh" element={<ServicesPage />} />
          <Route path="/thu-vien" element={<GalleryPage />} />
          <Route path="/lien-he" element={<ContactPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>

        {/* ADMIN */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminLayout />
            </AdminGuard>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="articles" element={<AdminArticlesPage />} />
          <Route path="gallery" element={<AdminGalleryPage />} />
          <Route path="comments" element={<AdminCommentsPage />} />
          <Route path="services" element={<AdminServicesPage />} />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        </Route>

        {/* fallback cho admin */}
        <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminAuthProvider>
  )
}