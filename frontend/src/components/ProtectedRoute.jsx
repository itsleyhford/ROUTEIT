// Blocks a page unless the user is logged in (and has the right role).
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ role, redirectTo = '/login' }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="empty-state">Loading…</div>;
  if (!user) return <Navigate to={redirectTo} replace state={{ from: location }} />;
  // After an admin reset, the user must choose a new password before anything else.
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />;
  return <Outlet />;
}
