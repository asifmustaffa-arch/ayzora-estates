import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/admin/AdminLayout';
import { ProtectedAdminRoute } from './components/admin/ProtectedAdminRoute';
import { MainLayout } from './components/layout/MainLayout';
import { PublicSeo } from './components/layout/PublicSeo';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { ToastProvider } from './context/ToastContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { BuyPropertyPage } from './pages/BuyPropertyPage';

import { SellPropertyPage } from './pages/SellPropertyPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminEnquiriesPage } from './pages/admin/AdminEnquiriesPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

function PublicPage({ children }: { children: ReactNode }) {
  return <MainLayout><PublicSeo />{children}</MainLayout>;
}

export function App() {
  return (
    <ToastProvider>
      <AdminAuthProvider>
        <SiteDataProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website Routes */}
              <Route path="/" element={<PublicPage><HomePage /></PublicPage>} />
              <Route path="/buy-property" element={<PublicPage><BuyPropertyPage /></PublicPage>} />
              <Route path="/properties" element={<Navigate to="/buy-property" replace />} />
              <Route path="/properties/:slug" element={<Navigate to="/buy-property" replace />} />
              <Route path="/about" element={<PublicPage><AboutPage /></PublicPage>} />
              <Route path="/contact" element={<PublicPage><ContactPage /></PublicPage>} />
              <Route path="/sell-property" element={<PublicPage><SellPropertyPage /></PublicPage>} />
              <Route path="/privacy-policy" element={<PublicPage><PrivacyPolicyPage /></PublicPage>} />

              {/* Admin Authentication */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Routes */}
              <Route element={<ProtectedAdminRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="properties" element={<Navigate to="/admin" replace />} />
                  <Route path="properties/new" element={<Navigate to="/admin" replace />} />
                  <Route path="properties/:id/edit" element={<Navigate to="/admin" replace />} />
                  <Route path="media" element={<Navigate to="/admin" replace />} />
                  <Route path="enquiries" element={<AdminEnquiriesPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<PublicPage><NotFoundPage /></PublicPage>} />
            </Routes>
          </BrowserRouter>
        </SiteDataProvider>
      </AdminAuthProvider>
    </ToastProvider>
  );
}

export default App;
