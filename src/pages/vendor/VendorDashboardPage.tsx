import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/hooks/useAuth';
import { useVendorDashboard, useVendorRevenueTrend } from '@/hooks/useVendor';
import { useStockAlerts } from '@/hooks/useStock';
import { RevenueTrendChart } from '@/components/charts/RevenueTrendChart';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import type { VerificationStatus } from '@/types/api';

const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  pending: 'En attente de validation',
  approved: 'Boutique validée',
  rejected: 'Boutique refusée',
};

const VERIFICATION_VARIANTS: Record<VerificationStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

export function VendorDashboardPage(): JSX.Element {
  const { data: profile, isLoading: isLoadingProfile, isError: isProfileError, refetch } = useCurrentUser();
  const vendorProfile = profile?.vendorProfile;
  const { data: stats, isLoading: isLoadingStats } = useVendorDashboard(vendorProfile?.id);
  const { data: stockAlerts } = useStockAlerts();
  const { data: revenueTrend } = useVendorRevenueTrend(vendorProfile?.id, 30);

  if (isLoadingProfile) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  // Distinct d'un simple "pas encore de boutique" : ne pas afficher un CTA de création trompeur
  // si le profil n'a en réalité pas pu être chargé (session expirée, réseau...).
  if (isProfileError) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Impossible de charger votre profil</CardTitle>
        <CardDescription className="mt-1">
          Vérifiez votre connexion et réessayez.
        </CardDescription>
        <Button className="mt-4" onClick={() => refetch()}>
          Réessayer
        </Button>
      </Card>
    );
  }

  if (!vendorProfile) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Vous n'avez pas encore de boutique</CardTitle>
        <CardDescription className="mt-1">
          Créez votre boutique pour commencer à vendre sur la marketplace.
        </CardDescription>
        <Button asChild className="mt-4">
          <Link to="/vendor/register">Créer ma boutique</Link>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{vendorProfile.shopName}</h1>
          <p className="text-sm text-slate-500">
            {vendorProfile.address}, {vendorProfile.city}
          </p>
        </div>
        <Badge variant={VERIFICATION_VARIANTS[vendorProfile.verificationStatus]}>
          {VERIFICATION_LABELS[vendorProfile.verificationStatus]}
        </Badge>
      </div>

      {isLoadingStats ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement du tableau de bord...
        </div>
      ) : (
        stats && (
          <>
            {stats.productCount === 0 && (
              <Card className="flex flex-col items-start justify-between gap-4 border-primary-100 bg-primary-50 sm:flex-row sm:items-center">
                <div>
                  <CardTitle>Votre boutique n'a pas encore de produit</CardTitle>
                  <CardDescription className="mt-1">
                    Ajoutez votre premier produit pour commencer à apparaître dans le catalogue.
                  </CardDescription>
                </div>
                <Button asChild className="shrink-0">
                  <Link to="/vendor/products">Ajouter mon premier produit</Link>
                </Button>
              </Card>
            )}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <StatCard label="Produits actifs" value={stats.productCount} />
              <StatCard label="Commandes en attente" value={stats.pendingOrders} />
              <StatCard label="CA du mois" value={`${stats.monthRevenue.toLocaleString('fr-FR')} FCFA`} />
              <StatCard label="Solde portefeuille" value={`${stats.walletBalance.toLocaleString('fr-FR')} FCFA`} />
              <StatCard label="Alertes de stock" value={stockAlerts?.length ?? 0} />
            </div>
          </>
        )
      )}

      {revenueTrend && (
        <RevenueTrendChart title="Chiffre d'affaires (30 derniers jours)" data={revenueTrend.days} />
      )}
    </div>
  );
}
