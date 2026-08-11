import { Link, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { Logo } from '@/components/layout/Logo';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { Button } from '@/components/ui/button';

const ROLE_LABELS: Record<string, string> = {
  buyer: 'Acheteur',
  vendor: 'Vendeur',
  vendor_staff: 'Employé',
  admin: 'Admin',
};

export function MainLayout(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const { data: cartItems } = useCart();
  const cartCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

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
            {user?.role === 'buyer' && (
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
                <Link
                  to={`/${user.role}`}
                  className="hidden items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 text-sm text-slate-700 hover:bg-slate-50 sm:flex"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span>{user.fullName.split(' ')[0]}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                    {ROLE_LABELS[user.role]}
                  </span>
                </Link>
                <Link to={`/${user.role}`} className="text-sm text-slate-700 hover:text-slate-900 sm:hidden">
                  Mon espace
                </Link>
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
