import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CadenceLogo } from './BrandLogo';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="antigravity-mesh flex min-h-dvh flex-col items-center justify-center gap-4">
        <CadenceLogo size={48} className="animate-pulse" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading your workspace…
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  return <>{children}</>;
}
