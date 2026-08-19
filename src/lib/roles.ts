import type { AuthenticatedUser, UserRole } from '@/types/api';

// Un compte peut cumuler plusieurs rôles (ex. vendor + buyer, pour qu'un vendeur puisse aussi
// acheter avec son propre compte — voir VendorsService.register côté backend). Cet ordre sert
// uniquement aux endroits qui doivent choisir UN rôle "principal" à afficher (lien du header,
// section par défaut de la sidebar), pas au contrôle d'accès (voir hasRole/ProtectedRoute).
const ROLE_PRIORITY: UserRole[] = ['admin', 'vendor', 'vendor_staff', 'buyer'];

export function hasRole(
  user: Pick<AuthenticatedUser, 'roles'> | null | undefined,
  role: UserRole,
): boolean {
  return Boolean(user?.roles.includes(role));
}

export function primaryRole(user: Pick<AuthenticatedUser, 'roles'>): UserRole {
  return ROLE_PRIORITY.find((role) => user.roles.includes(role)) ?? 'buyer';
}
