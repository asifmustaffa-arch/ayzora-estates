import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { LoadingState } from './AdminStates';

export function ProtectedAdminRoute() {
  const { adminUser, isCheckingSession } = useAdminAuth();
  const location = useLocation();

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <LoadingState label="Verifying Cloudflare Access session..." />
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
