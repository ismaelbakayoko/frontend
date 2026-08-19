import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Trophy } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import {
  useAdminRevenueTrend,
  useAdminStats,
  usePendingCompanies,
  usePendingVendors,
  useUpdateVendorStatus,
  useVerifyCompany,
  useVerifyVendor,
} from '@/hooks/useAdmin';
import { useTopVendors } from '@/hooks/useAnalytics';
import { fetchVendorPublicProfile } from '@/services/catalog.service';
import { RevenueTrendChart } from '@/components/charts/RevenueTrendChart';
import { RankedBarList } from '@/components/charts/RankedBarList';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { VendorSearchSelect } from '@/components/vendor/VendorSearchSelect';
import { getApiErrorMessage } from '@/lib/errors';
import type { PendingCompany, PendingVendor } from '@/types/api';

export function AdminDashboardPage(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const { data: stats, isLoading: isLoadingStats, isError: isStatsError } = useAdminStats();
  const {
    data: pendingVendors,
    isLoading: isLoadingVendors,
    isError: isVendorsError,
  } = usePendingVendors();
  const {
    data: pendingCompanies,
    isLoading: isLoadingCompanies,
    isError: isCompaniesError,
  } = usePendingCompanies();
  const { data: revenueTrend } = useAdminRevenueTrend(30);
  const { data: topVendors, isLoading: isLoadingTopVendors } = useTopVendors(30);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Espace administrateur</h1>
        <p className="text-slate-600">Bienvenue, {user?.fullName}.</p>
      </div>

      {isLoadingStats ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement des statistiques...
        </div>
      ) : isStatsError ? (
        <Card className="text-center text-sm text-danger-600">
          Impossible de charger les statistiques.
        </Card>
      ) : (
        stats && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            <StatCard label="Utilisateurs" value={stats.userCount} />
            <StatCard label="Boutiques actives" value={stats.activeVendorCount} />
            <StatCard label="Boutiques en attente" value={stats.pendingVendorCount} />
            <StatCard label="Entreprises actives" value={stats.activeCompanyCount} />
            <StatCard label="Entreprises en attente" value={stats.pendingCompanyCount} />
            <StatCard label="Commandes" value={stats.orderCount} />
            <StatCard label="Litiges ouverts" value={stats.openDisputeCount} />
            <StatCard label="CA plateforme" value={`${stats.totalRevenue.toLocaleString('fr-FR')} FCFA`} />
          </div>
        )
      )}

      {revenueTrend && (
        <RevenueTrendChart title="Chiffre d'affaires plateforme (30 derniers jours)" data={revenueTrend.days} />
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-primary-600" />
            <CardTitle>Top boutiques (30 derniers jours)</CardTitle>
          </div>
          <CardDescription>Classement par chiffre d'affaires généré sur la période.</CardDescription>
        </CardHeader>
        {isLoadingTopVendors ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : (
          <RankedBarList
            items={(topVendors ?? []).map((vendor) => ({
              id: vendor.vendorId,
              label: vendor.city ? `${vendor.shopName} — ${vendor.city}` : vendor.shopName,
              value: vendor.revenue,
              meta: `${vendor.orderCount} commande${vendor.orderCount > 1 ? 's' : ''}`,
            }))}
            valueFormatter={(value) => `${value.toLocaleString('fr-FR')} FCFA`}
            emptyMessage="Aucune vente livrée sur les 30 derniers jours."
          />
        )}
      </Card>

      <VendorStatusManager />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Boutiques en attente de validation</h2>
        {isLoadingVendors ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : isVendorsError ? (
          <Card className="text-center text-sm text-danger-600">
            Impossible de charger les boutiques en attente.
          </Card>
        ) : !pendingVendors || pendingVendors.items.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucune boutique en attente.</Card>
        ) : (
          <div className="space-y-3">
            {pendingVendors.items.map((vendor) => (
              <PendingVendorCard key={vendor.id} vendor={vendor} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Entreprises en attente de validation</h2>
        {isLoadingCompanies ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : isCompaniesError ? (
          <Card className="text-center text-sm text-danger-600">
            Impossible de charger les entreprises en attente.
          </Card>
        ) : !pendingCompanies || pendingCompanies.items.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucune entreprise en attente.</Card>
        ) : (
          <div className="space-y-3">
            {pendingCompanies.items.map((company) => (
              <PendingCompanyCard key={company.id} company={company} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function PendingVendorCard({ vendor }: { vendor: PendingVendor }): JSX.Element {
  const verifyVendorMutation = useVerifyVendor();
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-slate-900">{vendor.shopName}</p>
          <p className="text-sm text-slate-500">
            {vendor.address}, {vendor.city}
          </p>
          <p className="text-sm text-slate-500">
            {vendor.user.fullName} — {vendor.user.email ?? vendor.user.phone}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="success"
            disabled={verifyVendorMutation.isPending}
            onClick={() =>
              verifyVendorMutation.mutate(
                { vendorId: vendor.id, status: 'approved' },
                { onSuccess: () => toast.success('Boutique validée') },
              )
            }
          >
            Valider
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={verifyVendorMutation.isPending}
            onClick={() => setShowRejectForm((value) => !value)}
          >
            Refuser
          </Button>
        </div>
      </div>

      {showRejectForm && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <Input
            type="text"
            placeholder="Motif du refus"
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            className="flex-1"
          />
          <Button
            size="sm"
            variant="danger"
            disabled={verifyVendorMutation.isPending}
            onClick={() =>
              verifyVendorMutation.mutate(
                { vendorId: vendor.id, status: 'rejected', rejectionReason },
                { onSuccess: () => toast.success('Boutique refusée') },
              )
            }
          >
            Confirmer le refus
          </Button>
        </div>
      )}

      {verifyVendorMutation.isError && (
        <p className="mt-2 text-sm text-danger-600">
          {getApiErrorMessage(verifyVendorMutation.error, 'Action impossible')}
        </p>
      )}
    </Card>
  );
}

function PendingCompanyCard({ company }: { company: PendingCompany }): JSX.Element {
  const verifyCompanyMutation = useVerifyCompany();
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-slate-900">{company.companyName}</p>
          <p className="text-sm text-slate-500">
            {company.address}, {company.city}
          </p>
          <p className="text-sm text-slate-500">
            {company.user.fullName} — {company.user.email ?? company.user.phone}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="success"
            disabled={verifyCompanyMutation.isPending}
            onClick={() =>
              verifyCompanyMutation.mutate(
                { companyId: company.id, status: 'approved' },
                { onSuccess: () => toast.success('Entreprise validée') },
              )
            }
          >
            Valider
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={verifyCompanyMutation.isPending}
            onClick={() => setShowRejectForm((value) => !value)}
          >
            Refuser
          </Button>
        </div>
      </div>

      {showRejectForm && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <Input
            type="text"
            placeholder="Motif du refus"
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            className="flex-1"
          />
          <Button
            size="sm"
            variant="danger"
            disabled={verifyCompanyMutation.isPending}
            onClick={() =>
              verifyCompanyMutation.mutate(
                { companyId: company.id, status: 'rejected', rejectionReason },
                { onSuccess: () => toast.success('Entreprise refusée') },
              )
            }
          >
            Confirmer le refus
          </Button>
        </div>
      )}

      {verifyCompanyMutation.isError && (
        <p className="mt-2 text-sm text-danger-600">
          {getApiErrorMessage(verifyCompanyMutation.error, 'Action impossible')}
        </p>
      )}
    </Card>
  );
}

function VendorStatusManager(): JSX.Element {
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [confirmingSuspend, setConfirmingSuspend] = useState(false);
  const updateStatusMutation = useUpdateVendorStatus();

  const {
    data: vendor,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['admin', 'vendor-lookup', searchedId],
    queryFn: () => fetchVendorPublicProfile(searchedId as string),
    enabled: Boolean(searchedId),
    retry: false,
  });

  return (
    <Card>
      <CardTitle>Gestion d'une boutique</CardTitle>
      <CardDescription className="mt-1">
        Recherchez une boutique par son nom pour l'activer ou la suspendre.
      </CardDescription>

      <div className="mt-4 max-w-sm">
        <Label>Boutique</Label>
        <VendorSearchSelect
          placeholder="Nom de la boutique..."
          onSelect={(vendor) => setSearchedId(vendor.id)}
        />
      </div>

      {isLoading && (
        <div className="mt-3 flex items-center gap-2 text-slate-500">
          <Spinner /> Recherche...
        </div>
      )}
      {isError && <p className="mt-3 text-sm text-danger-600">Boutique introuvable.</p>}

      {vendor && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2">
          <div>
            <p className="font-medium text-slate-900">{vendor.shopName}</p>
            <p className="text-sm text-slate-500">{vendor.city}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={vendor.isActive ? 'success' : 'danger'}>
              {vendor.isActive ? 'Active' : 'Suspendue'}
            </Badge>
            <Button
              size="sm"
              variant={vendor.isActive ? 'danger' : 'success'}
              disabled={updateStatusMutation.isPending}
              onClick={() =>
                vendor.isActive
                  ? setConfirmingSuspend(true)
                  : updateStatusMutation.mutate(
                      { vendorId: vendor.id, isActive: true },
                      { onSuccess: () => toast.success('Boutique activée') },
                    )
              }
            >
              {vendor.isActive ? 'Suspendre' : 'Activer'}
            </Button>
          </div>
        </div>
      )}

      {vendor && (
        <ConfirmDialog
          open={confirmingSuspend}
          onOpenChange={setConfirmingSuspend}
          variant="danger"
          title="Suspendre cette boutique ?"
          description={`« ${vendor.shopName} » disparaîtra du catalogue et ne pourra plus vendre tant qu'elle n'est pas réactivée.`}
          confirmLabel="Suspendre"
          isConfirming={updateStatusMutation.isPending}
          onConfirm={() =>
            updateStatusMutation.mutate(
              { vendorId: vendor.id, isActive: false },
              {
                onSuccess: () => {
                  setConfirmingSuspend(false);
                  toast.success('Boutique suspendue');
                },
              },
            )
          }
        />
      )}
    </Card>
  );
}
