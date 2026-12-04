import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

/**
 * ProtectedAdminRoute
 * ───────────────────
 * Only admins can access routes wrapped by this component.
 * Non-admins are redirected to /dashboard.
 */
const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, authReady } = useAuth();

  // Show loading indicator while auth state is being determined
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Redirect non-admin users to dashboard
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedAdminRoute;
