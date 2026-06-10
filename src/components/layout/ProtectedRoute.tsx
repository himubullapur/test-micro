import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import type { ModuleName, ActionName } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  module?: ModuleName;
  action?: ActionName;
}

export function ProtectedRoute({ children, module, action = 'read' }: ProtectedRouteProps) {
  const { user, isLoading, can } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (module && !can(module, action)) return <Navigate to="/" replace />;

  return <>{children}</>;
}
