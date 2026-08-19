import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  AlertTriangle,
  Boxes,
  ClipboardList,
  MoreHorizontal,
  Package,
  PackagePlus,
  PackageX,
  TrendingDown,
  Truck,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { useCurrentUser } from '@/hooks/useAuth';
import { useVendorProducts } from '@/hooks/useVendor';
import {
  useCreateStockAdjustment,
  useCreateStockEntry,
  useInventoryOverview,
  useStockAdjustments,
  useStockAlerts,
  useStockEntries,
} from '@/hooks/useStock';
import { useSuppliers } from '@/hooks/useSuppliers';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { StatCard } from '@/components/ui/stat-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PremiumFeatureGate } from '@/components/vendor/PremiumFeatureGate';
import { getApiErrorMessage, isForbidden } from '@/lib/errors';
import { cn } from '@/lib/utils';
import type { StockAdjustmentReason } from '@/types/api';

const REASON_LABELS: Record<StockAdjustmentReason, string> = {
  correction: 'Correction',
  loss: 'Perte',
  damage: 'Casse',
  inventory_count: 'Inventaire',
  other: 'Autre',
};

const REASON_ICONS: Record<StockAdjustmentReason, LucideIcon> = {
  correction: Wrench,
  loss: TrendingDown,
  damage: AlertTriangle,
  inventory_count: ClipboardList,
  other: MoreHorizontal,
};

function fcfa(value: number): string {
  return `${value.toLocaleString('fr-FR')} FCFA`;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface AdjustmentFormValues {
  productId: string;
  quantityDelta: number;
  reason: StockAdjustmentReason;
  notes: string;
}

interface RestockFormValues {
  productId: string;
  supplierId: string;
  quantityAdded: number;
  unitCost: number;
  date: string;
  notes: string;
}

export function VendorStockPage(): JSX.Element {
  const { data: profile, isLoading: isLoadingProfile } = useCurrentUser();
  const vendorId = profile?.vendorProfile?.id;

  const { data: products } = useVendorProducts(vendorId);
  const { data: overview } = useInventoryOverview();
  const { data: alerts, isLoading: isLoadingAlerts } = useStockAlerts();
  const { data: adjustments, isLoading: isLoadingAdjustments } = useStockAdjustments();
  const createAdjustmentMutation = useCreateStockAdjustment();

  const entriesQuery = useStockEntries();
  const suppliersQuery = useSuppliers();
  const createEntryMutation = useCreateStockEntry();

  const adjustmentForm = useForm<AdjustmentFormValues>({ defaultValues: { reason: 'correction' } });
  const restockForm = useForm<RestockFormValues>({
    defaultValues: { date: today(), supplierId: '' },
  });

  if (isLoadingProfile) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  const onSubmitAdjustment = (values: AdjustmentFormValues): void => {
    createAdjustmentMutation.mutate(
      {
        productId: values.productId,
        quantityDelta: Number(values.quantityDelta),
        reason: values.reason,
        notes: values.notes || undefined,
      },
      {
        onSuccess: () =>
          adjustmentForm.reset({ productId: '', quantityDelta: 0, reason: 'correction', notes: '' }),
      },
    );
  };

  const onSubmitRestock = (values: RestockFormValues): void => {
    createEntryMutation.mutate(
      {
        productId: values.productId,
        supplierId: values.supplierId || undefined,
        quantityAdded: Number(values.quantityAdded),
        unitCost: Number(values.unitCost),
        date: values.date,
        notes: values.notes || undefined,
      },
      {
        onSuccess: () =>
          restockForm.reset({ productId: '', supplierId: '', quantityAdded: 0, unitCost: 0, date: today(), notes: '' }),
      },
    );
  };

  const alertsCount = (overview?.lowStockCount ?? 0) + (overview?.outOfStockCount ?? 0);
  const restockForbidden = isForbidden(entriesQuery.error) || isForbidden(suppliersQuery.error);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-white p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
            <Boxes className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Stock</h1>
            <p className="text-slate-600">
              Vos niveaux de stock, ajustements et réapprovisionnements, en un coup d'œil.
            </p>
          </div>
        </div>
      </div>

      {overview && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Valeur du stock"
            value={fcfa(overview.totalRetailValue)}
            icon={Wallet}
            tone="primary"
            hint={`${overview.activeProductCount} produits actifs`}
          />
          <StatCard
            label="Unités en stock"
            value={overview.totalUnitsInStock}
            icon={Package}
            tone="success"
          />
          <StatCard
            label="Produits en alerte"
            value={alertsCount}
            icon={AlertTriangle}
            tone={overview.outOfStockCount > 0 ? 'danger' : alertsCount > 0 ? 'warning' : 'success'}
            hint={overview.outOfStockCount > 0 ? `${overview.outOfStockCount} en rupture` : undefined}
          />
          <StatCard
            label="Réappros ce mois"
            value={overview.entriesThisMonth}
            icon={PackagePlus}
            tone="primary"
            hint={overview.entriesThisMonth > 0 ? fcfa(overview.entriesValueThisMonth) : undefined}
          />
        </div>
      )}

      <Tabs defaultValue="alerts">
        <TabsList>
          <TabsTrigger value="alerts">
            <AlertTriangle className="h-4 w-4" /> Alertes
            {Boolean(alerts?.length) && <Badge variant="warning">{alerts?.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="adjustments">
            <Wrench className="h-4 w-4" /> Ajustements
          </TabsTrigger>
          <TabsTrigger value="restock">
            <Truck className="h-4 w-4" /> Réapprovisionnement
          </TabsTrigger>
        </TabsList>

        <TabsContent value="alerts">
          {isLoadingAlerts ? (
            <div className="flex items-center gap-2 text-slate-500">
              <Spinner /> Chargement...
            </div>
          ) : !alerts || alerts.length === 0 ? (
            <Card className="flex flex-col items-center gap-2 py-10 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success-50 text-success-600">
                <Package className="h-5 w-5" />
              </span>
              <p className="text-sm text-slate-500">Aucun produit en alerte de stock. Tout va bien !</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {alerts.map((product) => {
                const isOutOfStock = product.stockStatus === 'out_of_stock';
                return (
                  <div
                    key={product.id}
                    className={cn(
                      'flex items-center justify-between gap-4 rounded-xl border-l-4 bg-white p-4 shadow-card',
                      isOutOfStock ? 'border-l-danger-600' : 'border-l-warning-600',
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                          isOutOfStock ? 'bg-danger-50 text-danger-600' : 'bg-warning-50 text-warning-600',
                        )}
                      >
                        {isOutOfStock ? <PackageX className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                      </span>
                      <div>
                        <p className="font-medium text-slate-900">{product.name}</p>
                        <p className="text-sm text-slate-500">
                          Stock actuel : {product.stockQuantity} (seuil : {product.lowStockThreshold})
                        </p>
                      </div>
                    </div>
                    <Badge variant={isOutOfStock ? 'danger' : 'warning'}>
                      {isOutOfStock ? 'Rupture' : 'Stock faible'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="adjustments">
          <div className="space-y-6">
            <Card className="p-6">
              <CardHeader>
                <CardTitle>Ajustement rapide</CardTitle>
                <CardDescription>
                  Corrigez le stock hors vente ou réapprovisionnement (casse, perte, inventaire).
                </CardDescription>
              </CardHeader>

              <form onSubmit={adjustmentForm.handleSubmit(onSubmitAdjustment)} className="space-y-4" noValidate>
                <div>
                  <Label htmlFor="productId">Produit</Label>
                  <Select
                    id="productId"
                    {...adjustmentForm.register('productId', { required: 'Choisissez un produit' })}
                  >
                    <option value="">Sélectionner...</option>
                    {products?.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} (stock actuel : {product.stockQuantity})
                      </option>
                    ))}
                  </Select>
                  <FormError message={adjustmentForm.formState.errors.productId?.message} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="quantityDelta">
                      Variation (négatif pour retirer, positif pour ajouter)
                    </Label>
                    <Input
                      id="quantityDelta"
                      type="number"
                      {...adjustmentForm.register('quantityDelta', {
                        required: 'La variation est requise',
                        validate: (value) => Number(value) !== 0 || 'La variation ne peut pas être nulle',
                      })}
                    />
                    <FormError message={adjustmentForm.formState.errors.quantityDelta?.message} />
                  </div>
                  <div>
                    <Label htmlFor="reason">Motif</Label>
                    <Select id="reason" {...adjustmentForm.register('reason')}>
                      {Object.entries(REASON_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notes (optionnel)</Label>
                  <Textarea id="notes" rows={2} {...adjustmentForm.register('notes')} />
                </div>

                {createAdjustmentMutation.isError && (
                  <FormError
                    message={getApiErrorMessage(createAdjustmentMutation.error, 'Ajustement impossible')}
                  />
                )}

                <Button type="submit" disabled={createAdjustmentMutation.isPending}>
                  {createAdjustmentMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
                  {createAdjustmentMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
              </form>
            </Card>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-900">Historique des ajustements</h2>
              {isLoadingAdjustments ? (
                <div className="flex items-center gap-2 text-slate-500">
                  <Spinner /> Chargement...
                </div>
              ) : !adjustments || adjustments.length === 0 ? (
                <Card className="text-center text-sm text-slate-500">Aucun ajustement enregistré.</Card>
              ) : (
                <div className="space-y-2">
                  {adjustments.map((adjustment) => {
                    const ReasonIcon = REASON_ICONS[adjustment.reason];
                    return (
                      <div
                        key={adjustment.id}
                        className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-card"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                            <ReasonIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-medium text-slate-900">{adjustment.product.name}</p>
                            <p className="text-sm text-slate-500">
                              {REASON_LABELS[adjustment.reason]}
                              {adjustment.notes ? ` — ${adjustment.notes}` : ''} —{' '}
                              {new Date(adjustment.createdAt).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <Badge variant={adjustment.quantityDelta < 0 ? 'danger' : 'success'}>
                          {adjustment.quantityDelta > 0 ? '+' : ''}
                          {adjustment.quantityDelta}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </TabsContent>

        <TabsContent value="restock">
          {restockForbidden ? (
            <PremiumFeatureGate description="Le suivi des réapprovisionnements et des fournisseurs nécessite un abonnement premium actif." />
          ) : (
            <div className="space-y-6">
              <Card className="p-6">
                <CardHeader>
                  <CardTitle>Nouveau réapprovisionnement</CardTitle>
                  <CardDescription>Enregistrez une entrée de stock auprès d'un fournisseur.</CardDescription>
                </CardHeader>

                <form onSubmit={restockForm.handleSubmit(onSubmitRestock)} className="space-y-4" noValidate>
                  <div>
                    <Label htmlFor="restockProductId">Produit</Label>
                    <Select
                      id="restockProductId"
                      {...restockForm.register('productId', { required: 'Choisissez un produit' })}
                    >
                      <option value="">Sélectionner...</option>
                      {products?.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} (stock actuel : {product.stockQuantity})
                        </option>
                      ))}
                    </Select>
                    <FormError message={restockForm.formState.errors.productId?.message} />
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="supplierId">Fournisseur (optionnel)</Label>
                      <Link to="/vendor/suppliers" className="text-xs font-medium text-primary-600 hover:underline">
                        Nouveau fournisseur
                      </Link>
                    </div>
                    <Select id="supplierId" {...restockForm.register('supplierId')}>
                      <option value="">Aucun</option>
                      {suppliersQuery.data?.map((supplier) => (
                        <option key={supplier.id} value={supplier.id}>
                          {supplier.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <Label htmlFor="quantityAdded">Quantité ajoutée</Label>
                      <Input
                        id="quantityAdded"
                        type="number"
                        min={1}
                        {...restockForm.register('quantityAdded', {
                          required: 'La quantité est requise',
                          min: { value: 1, message: 'Doit être positive' },
                        })}
                      />
                      <FormError message={restockForm.formState.errors.quantityAdded?.message} />
                    </div>
                    <div>
                      <Label htmlFor="unitCost">Coût unitaire (FCFA)</Label>
                      <Input
                        id="unitCost"
                        type="number"
                        min={0}
                        step="0.01"
                        {...restockForm.register('unitCost', {
                          required: 'Le coût unitaire est requis',
                          min: { value: 0.01, message: 'Doit être positif' },
                        })}
                      />
                      <FormError message={restockForm.formState.errors.unitCost?.message} />
                    </div>
                    <div>
                      <Label htmlFor="date">Date</Label>
                      <Input id="date" type="date" max={today()} {...restockForm.register('date', { required: true })} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="restockNotes">Notes (optionnel)</Label>
                    <Textarea id="restockNotes" rows={2} {...restockForm.register('notes')} />
                  </div>

                  {createEntryMutation.isError && (
                    <FormError
                      message={getApiErrorMessage(createEntryMutation.error, 'Réapprovisionnement impossible')}
                    />
                  )}

                  <Button type="submit" disabled={createEntryMutation.isPending}>
                    {createEntryMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
                    {createEntryMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                </form>
              </Card>

              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-900">Historique des réapprovisionnements</h2>
                {entriesQuery.isLoading ? (
                  <div className="flex items-center gap-2 text-slate-500">
                    <Spinner /> Chargement...
                  </div>
                ) : !entriesQuery.data || entriesQuery.data.length === 0 ? (
                  <Card className="text-center text-sm text-slate-500">Aucun réapprovisionnement enregistré.</Card>
                ) : (
                  <div className="space-y-2">
                    {entriesQuery.data.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-card"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                            <PackagePlus className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-medium text-slate-900">{entry.product.name}</p>
                            <p className="text-sm text-slate-500">
                              {entry.supplier?.name ?? 'Fournisseur non renseigné'} —{' '}
                              {new Date(entry.date).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="success">+{entry.quantityAdded}</Badge>
                          <p className="mt-1 text-xs text-slate-400">{fcfa(entry.totalCost)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
