import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthenticatedUser } from '@/types/api';

interface AuthState {
  user: AuthenticatedUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (session: { user: AuthenticatedUser; accessToken: string; refreshToken: string }) => void;
  updateUser: (patch: Partial<AuthenticatedUser>) => void;
  clearSession: () => void;
}

// Persisté en localStorage pour survivre au rechargement de la PWA (connexions mobiles instables).
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: ({ user, accessToken, refreshToken }) => set({ user, accessToken, refreshToken }),
      // Le rôle applicatif est vérifié fraîchement côté serveur à chaque requête (voir JwtAuthGuard) ;
      // cette mise à jour ne sert qu'à garder l'affichage/le routing client synchronisés
      // (ex. juste après la création d'une boutique, qui fait passer le rôle de buyer à vendor).
      updateUser: (patch) => set((state) => (state.user ? { user: { ...state.user, ...patch } } : state)),
      clearSession: () => set({ user: null, accessToken: null, refreshToken: null }),
    }),
    { name: 'marketplace-auth' },
  ),
);
