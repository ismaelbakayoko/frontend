import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { fetchCurrentUser, login, logout, register, type AuthSession } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';

export const CURRENT_USER_QUERY_KEY = ['auth', 'me'];

function routeForRole(role: AuthSession['user']['role']): string {
  // vendor_staff n'a pas d'espace dédié : les employés partagent /vendor avec le propriétaire.
  return role === 'vendor_staff' ? '/vendor' : `/${role}`;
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

  return useMutation({
    mutationFn: (values: RegisterFormValues) => register(values),
    onSuccess: (session) => {
      setSession(session);
      navigate(routeForRole(session.user.role));
    },
  });
}

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (values: LoginFormValues) => login(values),
    onSuccess: (session) => {
      setSession(session);
      navigate(routeForRole(session.user.role));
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
