import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, User } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/hooks/useAuth';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { ROLE_LABELS, SECTION_TITLES, type DashboardSection } from '@/config/navigation';

interface DashboardTopbarProps {
  section: DashboardSection;
  onOpenSidebar: () => void;
}

export function DashboardTopbar({ section, onOpenSidebar }: DashboardTopbarProps): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(event: MouseEvent): void {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-base font-semibold text-slate-900 sm:text-lg">{SECTION_TITLES[section]}</h1>
      </div>

      <div className="flex items-center gap-2">
        <Link
          to="/catalog"
          className="hidden px-1 text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline"
        >
          Catalogue
        </Link>
        <NotificationBell />

        {user && (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((value) => !value)}
              className="flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden sm:inline">{user.fullName.split(' ')[0]}</span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="truncate text-sm font-medium text-slate-900">{user.fullName}</p>
                  <p className="text-xs text-slate-500">
                    {user.roles.map((role) => ROLE_LABELS[role]).join(' · ')}
                  </p>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-4 w-4" /> Mon profil
                </Link>
                <button
                  type="button"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger-600 hover:bg-danger-50 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" /> Déconnexion
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
