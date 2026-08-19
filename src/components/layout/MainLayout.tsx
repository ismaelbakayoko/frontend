import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { Logo } from '@/components/layout/Logo';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { Button } from '@/components/ui/button';
import { DASHBOARD_ENTRY } from '@/config/navigation';
import { primaryRole } from '@/lib/roles';
import { getGuestCartCount } from '@/lib/guestCart';

export function MainLayout(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const { data: cartItems } = useCart();
  // Un visiteur non connecté n'a pas de panier serveur (voir useCart) : son compteur vient du
  // panier local, relu à chaque navigation (voir addGuestCartItem dans ProductDetailPage) grâce à
  // useLocation() qui force ce composant à se ré-évaluer à chaque changement de route.
  useLocation();
  const cartCount = user
    ? (cartItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0)
    : getGuestCartCount();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 py-3 sm:px-6">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="flex items-center gap-1 text-sm sm:gap-3">
            <Link to="/catalog" className="px-1 text-sm font-medium text-slate-700 hover:text-slate-900 sm:px-2">
              Catalogue
            </Link>
            {(!user || user.roles.includes('buyer')) && (
              <Link
                to="/buyer/cart"
                className="relative px-1 text-sm font-medium text-slate-700 hover:text-slate-900 sm:px-2"
              >
                Panier
                {cartCount > 0 && (
                  <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-600 px-1 text-xs font-semibold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            {user ? (
              <>
                <NotificationBell />
                <Button asChild variant="outline" size="sm">
                  <Link to={DASHBOARD_ENTRY[primaryRole(user)].path}>
                    {DASHBOARD_ENTRY[primaryRole(user)].label}
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                >
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-1 text-sm font-medium text-slate-700 hover:text-slate-900 sm:px-2"
                >
                  Connexion
                </Link>
                <Button asChild size="sm">
                  <Link to="/register">Inscription</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-slate-500 sm:px-6">
          © {new Date().getFullYear()} Marketplace Bâtiment & Quincaillerie — Côte d'Ivoire
        </div>
      </footer>
    </div>
  );
}
