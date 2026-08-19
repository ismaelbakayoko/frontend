import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { primaryRole } from '@/lib/roles';
import type { UserRole } from '@/types/api';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

// Bloque l'accès aux routes enfants si l'utilisateur n'est pas connecté, ou n'a pas le rôle requis.
// Le contrôle d'accès réel reste appliqué côté API (Guards NestJS) ; ce garde n'est qu'une
// commodité de navigation côté client.
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    // Conserve la page visée pour y revenir après connexion (voir useLogin dans useAuth.ts),
    // au lieu d'atterrir systématiquement sur le dashboard générique du rôle.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.some((role) => user.roles.includes(role))) {
    // vendor_staff n'a pas d'espace dédié : il partage /vendor avec le propriétaire de la boutique.
    const main = primaryRole(user);
    const fallbackPath = main === 'vendor_staff' ? 'vendor' : main;
    return <Navigate to={`/${fallbackPath}`} replace />;
  }

  return <Outlet />;
}
