import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import Spinner from '@/components/ui/Spinner';

/**
 * Wraps a route that requires authentication.
 *
 * Props:
 *   adminOnly  – if true, also requires role === 'admin'
 *   redirectTo – where to send unauthenticated users (default: /login)
 */
const ProtectedRoute = ({
  children,
  adminOnly = false,
  redirectTo = '/login',
}) => {
  const { isAuthenticated, isAdmin, authReady } = useAuth();
  const location = useLocation();

  // Wait for the bootstrap /me check to complete before redirecting
  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={redirectTo}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
