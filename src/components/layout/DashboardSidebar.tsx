import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useCurrentUser } from '@/hooks/useAuth';
import { Logo } from '@/components/layout/Logo';
import { cn } from '@/lib/utils';
import { getSidebarNav, type DashboardSection } from '@/config/navigation';
import { primaryRole } from '@/lib/roles';

interface DashboardSidebarProps {
  section: DashboardSection;
  isOpen: boolean;
  onClose: () => void;
}

// Un compte buyer jongle entre son espace achats et son espace entreprise (même rôle applicatif,
// cf. auth.store.ts) : ce switcher évite d'avoir à repasser par le header pour changer d'espace.
function BuyerSpaceSwitcher({ section }: { section: DashboardSection }): JSX.Element {
  const tabs: Array<{ label: string; to: DashboardSection & ('buyer' | 'company'); path: string }> = [
    { label: 'Achats', to: 'buyer', path: '/buyer' },
    { label: 'Entreprise', to: 'company', path: '/company' },
  ];

  return (
    <div className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.path}
          className={cn(
            'rounded-md px-2 py-1.5 text-center text-xs font-medium transition-colors',
            section === tab.to ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700',
          )}
        >
          {tab.label}
        </NavLink>
      ))}
    </div>
  );
}

export function DashboardSidebar({ section, isOpen, onClose }: DashboardSidebarProps): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const { data: profile } = useCurrentUser();
  const isCompanyOwner = Boolean(profile?.companyProfile && profile.companyProfile.userId === profile.id);

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  if (!user) {
    return <></>;
  }

  const navItems = getSidebarNav({ section, role: primaryRole(user), isCompanyOwner });

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-5">
        <Link to="/">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {/* Un vendor a aussi le rôle buyer (voir lib/roles.ts) : on n'affiche ce switcher que
        dans les sections qu'il concerne réellement (achats/entreprise), pas dans l'espace
        boutique d'un vendeur. */}
        {(section === 'buyer' || section === 'company') && <BuyerSpaceSwitcher section={section} />}

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop : colonne fixe toujours visible. */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">{content}</aside>

      {/* Mobile : panneau plein écran + backdrop, monté seulement quand ouvert pour l'accessibilité. */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
          <aside className="relative z-10 h-full w-72 bg-white shadow-xl">{content}</aside>
        </div>
      )}
    </>
  );
}
