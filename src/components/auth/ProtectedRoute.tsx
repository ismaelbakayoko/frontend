import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import type { UserRole } from '@/types/api';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

// Bloque l'accès aux routes enfants si l'utilisateur n'est pas connecté, ou n'a pas le rôle requis.
// Le contrôle d'accès réel reste appliqué côté API (Guards NestJS) ; ce garde n'est qu'une
// commodité de navigation côté client.
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps): JSX.Element {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // vendor_staff n'a pas d'espace dédié : il partage /vendor avec le propriétaire de la boutique.
    const fallbackPath = user.role === 'vendor_staff' ? 'vendor' : user.role;
    return <Navigate to={`/${fallbackPath}`} replace />;
  }

  return <Outlet />;
}
