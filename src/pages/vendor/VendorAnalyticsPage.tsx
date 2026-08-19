import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LineChart,
  PackageCheck,
  Truck,
  Wrench,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { useVendorAnalyticsOverview } from '@/hooks/useAnalytics';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatCard } from '@/components/ui/stat-card';
import { Spinner } from '@/components/ui/spinner';
import { RankedBarList } from '@/components/charts/RankedBarList';
import { PremiumFeatureGate } from '@/components/vendor/PremiumFeatureGate';
import { isForbidden } from '@/lib/errors';
import { firstDayOfMonth, today } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { VendorOrderStatus } from '@/types/api';

const STATUS_LABELS: Record<VendorOrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready: 'Prête',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

const STATUS_ICONS: Record<VendorOrderStatus, LucideIcon> = {
  pending: Clock,
  confirmed: CheckCircle2,
  preparing: Wrench,
  ready: PackageCheck,
  delivered: Truck,
  cancelled: XCircle,
};

// Couleurs réservées au statut (jamais réutilisées comme identité de série), reprises de la
// même convention que VendorOrdersPage (STATUS_VARIANTS) pour qu'un statut se lise pareil
// partout dans l'espace vendeur.
const STATUS_BAR_CLASSES: Record<VendorOrderStatus, string> = {
  pending: 'bg-warning-600',
  confirmed: 'bg-primary-600',
  preparing: 'bg-primary-600',
  ready: 'bg-primary-600',
  delivered: 'bg-success-600',
  cancelled: 'bg-danger-600',
};

const STATUS_ORDER: VendorOrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'delivered',
  'cancelled',
];

function fcfa(value: number): string {
  return `${value.toLocaleString('fr-FR')} FCFA`;
}

export function VendorAnalyticsPage(): JSX.Element {
  const [periodStart, setPeriodStart] = useState(firstDayOfMonth());
  const [periodEnd, setPeriodEnd] = useState(today());

  const overviewQuery = useVendorAnalyticsOverview(periodStart, periodEnd);

  if (isForbidden(overviewQuery.error)) {
    return (
      <PremiumFeatureGate description="Les statistiques de vente nécessitent un abonnement premium actif." />
    );
  }

  const overview = overviewQuery.data;
  const totalOrders = overview
    ? Object.values(overview.orderStatusBreakdown).reduce((sum, count) => sum + count, 0)
    : 0;
  const cancelledCount = overview?.orderStatusBreakdown.cancelled ?? 0;
  const cancelledRate = totalOrders > 0 ? Math.round((cancelledCount / totalOrders) * 1000) / 10 : 0;
  const maxStatusCount = overview
    ? Math.max(...STATUS_ORDER.map((status) => overview.orderStatusBreakdown[status]), 1)
    : 1;

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-white p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
            <LineChart className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Statistiques</h1>
            <p className="text-slate-600">
              Vos meilleures ventes, l'état de vos commandes et l'évolution du chiffre d'affaires.
            </p>
          </div>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <Label htmlFor="periodStart">Du</Label>
            <Input
              id="periodStart"
              type="date"
              value={periodStart}
              max={periodEnd}
              onChange={(event) => setPeriodStart(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="periodEnd">Au</Label>
            <Input
              id="periodEnd"
              type="date"
              value={periodEnd}
              min={periodStart}
              max={today()}
              onChange={(event) => setPeriodEnd(event.target.value)}
            />
          </div>
        </div>
      </Card>

      {overviewQuery.isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement des statistiques...
        </div>
      ) : (
        overview && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                label="Chiffre d'affaires"
                value={fcfa(overview.revenue.current)}
                tone="primary"
                hint={`Période précédente : ${fcfa(overview.revenue.previous)}`}
                trend={{ changePercent: overview.revenue.changePercent }}
              />
              <StatCard label="Commandes sur la période" value={totalOrders} tone="neutral" />
              <StatCard
                label="Taux d'annulation"
                value={`${cancelledRate}%`}
                tone={cancelledRate > 10 ? 'danger' : 'success'}
                hint={`${cancelledCount} commande(s) annulée(s)`}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Statut des commandes</CardTitle>
                  <CardDescription>Répartition sur la période sélectionnée.</CardDescription>
                </CardHeader>
                {totalOrders === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">Aucune commande sur cette période.</p>
                ) : (
                  <div className="space-y-3">
                    {STATUS_ORDER.map((status) => {
                      const Icon = STATUS_ICONS[status];
                      const count = overview.orderStatusBreakdown[status];
                      return (
                        <div key={status}>
                          <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                            <span className="flex items-center gap-1.5 font-medium text-slate-900">
                              <Icon className="h-3.5 w-3.5 text-slate-400" /> {STATUS_LABELS[status]}
                            </span>
                            <span className="tabular-nums text-slate-600">{count}</span>
                          </div>
                          <div className="h-2.5 rounded-md bg-slate-100">
                            <div
                              className={cn('h-full rounded-r-md', STATUS_BAR_CLASSES[status])}
                              style={{ width: `${count > 0 ? Math.max((count / maxStatusCount) * 100, 3) : 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Meilleures ventes</CardTitle>
                  <CardDescription>Top 5 produits par chiffre d'affaires (en ligne + caisse).</CardDescription>
                </CardHeader>
                <RankedBarList
                  items={overview.topProducts.map((product) => ({
                    id: product.productId,
                    label: product.name,
                    value: product.revenue,
                    meta: `${product.quantitySold} vendu${product.quantitySold > 1 ? 's' : ''}`,
                  }))}
                  valueFormatter={fcfa}
                  emptyMessage="Aucune vente sur cette période."
                />
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Chiffre d'affaires par catégorie</CardTitle>
                <CardDescription>Quelles familles de produits contribuent le plus à vos ventes.</CardDescription>
              </CardHeader>
              <RankedBarList
                items={overview.revenueByCategory.map((category) => ({
                  id: String(category.categoryId),
                  label: category.categoryName,
                  value: category.revenue,
                }))}
                valueFormatter={fcfa}
                emptyMessage="Aucune vente sur cette période."
              />
            </Card>
          </>
        )
      )}
    </div>
  );
}
