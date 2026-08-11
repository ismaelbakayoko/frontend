import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import {
  useAdminStats,
  usePendingCompanies,
  usePendingVendors,
  useVerifyCompany,
  useVerifyVendor,
} from '@/hooks/useAdmin';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Espace administrateur</h1>
        <p className="text-slate-600">Bienvenue, {user?.fullName}.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to="/admin/disputes">Litiges</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/admin/categories">Catégories</Link>
        </Button>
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
            onClick={() => verifyVendorMutation.mutate({ vendorId: vendor.id, status: 'approved' })}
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
              verifyVendorMutation.mutate({ vendorId: vendor.id, status: 'rejected', rejectionReason })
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
              verifyCompanyMutation.mutate({ companyId: company.id, status: 'approved' })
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
              verifyCompanyMutation.mutate({
                companyId: company.id,
                status: 'rejected',
                rejectionReason,
              })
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
