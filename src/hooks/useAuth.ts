import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate, type Location } from 'react-router-dom';
import { toast } from 'sonner';
import {
  fetchCurrentUser,
  forgotPassword,
  login,
  logout,
  register,
  updateProfile,
  type AuthSession,
  type UpdateProfilePayload,
} from '@/services/auth.service';
import { addCartItem } from '@/services/cart.service';
import { useAuthStore } from '@/store/auth.store';
import { clearGuestCart, getGuestCart } from '@/lib/guestCart';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';

export const CURRENT_USER_QUERY_KEY = ['auth', 'me'];

// Fusionne le panier local mis de côté avant connexion (voir ProductDetailPage) avec le panier
// serveur — POST /cart/items incrémente la quantité si le produit y est déjà (voir CartService
// côté backend), donc pas de risque de doublon même après plusieurs tentatives.
async function mergeGuestCart(queryClient: QueryClient): Promise<void> {
  const items = getGuestCart();
  if (items.length === 0) return;

  const results = await Promise.allSettled(
    items.map((item) => addCartItem(item.productId, item.quantity)),
  );
  clearGuestCart();
  queryClient.invalidateQueries({ queryKey: ['cart'] });

  if (results.some((result) => result.status === 'rejected')) {
    toast.error("Certains articles mis de côté n'ont pas pu être ajoutés à votre panier");
  }
}

// La plateforme est d'abord un catalogue : buyer/vendor/vendor_staff atterrissent sur "/" après
// connexion et rejoignent leur espace (dashboard + sidebar) via un lien explicite dans le header
// (voir dashboardPath dans MainLayout.tsx). admin n'a pas d'usage catalogue, donc va droit à /admin.
function routeForRole(roles: AuthSession['user']['roles']): string {
  return roles.includes('admin') ? '/admin' : '/';
}

// Profil complet (avec la boutique associée le cas échéant), rafraîchissable indépendamment
// de la session Zustand — utile après une action qui change l'état côté serveur sans
// réémettre de jeton (ex. création d'une boutique).
export function useCurrentUser() {
  const isAuthenticated = useAuthStore((state) => Boolean(state.accessToken));

  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: fetchCurrentUser,
    enabled: isAuthenticated,
  });
}

export function useRegister() {
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: RegisterFormValues) => register(values),
    onSuccess: async (session) => {
      setSession(session);
      await mergeGuestCart(queryClient);
      navigate(routeForRole(session.user.roles));
    },
  });
}

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Un lien profond protégé (ex. /vendor/orders) redirige ici avec la page visée dans le state
  // (voir ProtectedRoute) : on y revient en priorité plutôt que sur le dashboard générique du rôle.
  const location = useLocation();
  const from = (location.state as { from?: Location } | null)?.from;

  return useMutation({
    mutationFn: (values: LoginFormValues) => login(values),
    onSuccess: async (session) => {
      setSession(session);
      await mergeGuestCart(queryClient);
      navigate(from ? `${from.pathname}${from.search}` : routeForRole(session.user.roles));
    },
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: (email: string) => forgotPassword(email) });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateProfile(payload),
    onSuccess: (updated) => {
      updateUser({ fullName: updated.fullName, phone: updated.phone ?? undefined });
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    },
  });
}

export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: logout,
    // La session locale est effacée même si l'appel réseau échoue (jeton déjà expiré, hors-ligne...).
    onSettled: () => {
      clearSession();
      navigate('/login');
    },
  });
}
