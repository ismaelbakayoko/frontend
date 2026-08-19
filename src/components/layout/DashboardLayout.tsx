import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { DashboardSidebar } from '@/components/layout/DashboardSidebar';
import { DashboardTopbar } from '@/components/layout/DashboardTopbar';
import { primaryRole } from '@/lib/roles';
import type { DashboardSection } from '@/config/navigation';

const KNOWN_SECTIONS: DashboardSection[] = ['buyer', 'vendor', 'company', 'admin', 'profile'];

// /profile est partagé par tous les rôles : on rattache son espace au rôle courant (cf.
// routeForRole dans useAuth.ts) pour que la sidebar affiche la navigation pertinente.
function resolveSection(pathname: string, role: 'buyer' | 'vendor' | 'vendor_staff' | 'admin'): DashboardSection {
  const [, first] = pathname.split('/');
  if (first === 'profile') {
    return role === 'vendor_staff' ? 'vendor' : (role as DashboardSection);
  }
  return (KNOWN_SECTIONS as string[]).includes(first) ? (first as DashboardSection) : 'buyer';
}

export function DashboardLayout(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Un simple acheteur (sans rôle vendor/admin) n'a pas de dashboard à sidebar (voir
  // router/index.tsx) : son profil est géré directement sur /buyer (BuyerDashboardPage). Seul
  // /company reste légitime pour un buyer ici, s'il gère un compte entreprise.
  const main = primaryRole(user);
  if (main === 'buyer' && location.pathname === '/profile') {
    return <Navigate to="/buyer" replace />;
  }

  const section = resolveSection(location.pathname, main);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardSidebar section={section} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar section={section} onOpenSidebar={() => setIsSidebarOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
