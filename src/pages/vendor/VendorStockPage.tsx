import { useForm } from 'react-hook-form';
import { useCurrentUser } from '@/hooks/useAuth';
import { useVendorProducts } from '@/hooks/useVendor';
import { useCreateStockAdjustment, useStockAdjustments, useStockAlerts } from '@/hooks/useStock';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import type { StockAdjustmentReason } from '@/types/api';

const REASON_LABELS: Record<StockAdjustmentReason, string> = {
  correction: 'Correction',
  loss: 'Perte',
  damage: 'Casse',
  inventory_count: 'Inventaire',
  other: 'Autre',
};

interface AdjustmentFormValues {
  productId: string;
  quantityDelta: number;
  reason: StockAdjustmentReason;
  notes: string;
}

export function VendorStockPage(): JSX.Element {
  const { data: profile, isLoading: isLoadingProfile } = useCurrentUser();
  const vendorId = profile?.vendorProfile?.id;

  const { data: products } = useVendorProducts(vendorId);
  const { data: alerts, isLoading: isLoadingAlerts } = useStockAlerts();
  const { data: adjustments, isLoading: isLoadingAdjustments } = useStockAdjustments();
  const createAdjustmentMutation = useCreateStockAdjustment();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdjustmentFormValues>({ defaultValues: { reason: 'correction' } });

  if (isLoadingProfile) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  const onSubmit = (values: AdjustmentFormValues): void => {
    createAdjustmentMutation.mutate(
      {
        productId: values.productId,
        quantityDelta: Number(values.quantityDelta),
        reason: values.reason,
        notes: values.notes || undefined,
      },
      { onSuccess: () => reset({ productId: '', quantityDelta: 0, reason: 'correction', notes: '' }) },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Stock</h1>
        <p className="text-slate-600">Alertes de rupture et ajustements manuels.</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Produits en alerte</h2>
        {isLoadingAlerts ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : !alerts || alerts.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucun produit en alerte de stock.</Card>
        ) : (
          <div className="space-y-2">
            {alerts.map((product) => (
              <Card key={product.id} className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{product.name}</p>
                  <p className="text-sm text-slate-500">
                    Stock actuel : {product.stockQuantity} (seuil : {product.lowStockThreshold})
                  </p>
                </div>
                <Badge variant={product.stockStatus === 'out_of_stock' ? 'danger' : 'warning'}>
                  {product.stockStatus === 'out_of_stock' ? 'Rupture' : 'Stock faible'}
                </Badge>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>Ajustement rapide</CardTitle>
          <CardDescription>
            Corrigez le stock hors vente ou réapprovisionnement (casse, perte, inventaire).
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="productId">Produit</Label>
            <Select id="productId" {...register('productId', { required: 'Choisissez un produit' })}>
              <option value="">Sélectionner...</option>
              {products?.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} (stock actuel : {product.stockQuantity})
                </option>
              ))}
            </Select>
            <FormError message={errors.productId?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="quantityDelta">
                Variation (négatif pour retirer, positif pour ajouter)
              </Label>
              <Input
                id="quantityDelta"
                type="number"
                {...register('quantityDelta', {
                  required: 'La variation est requise',
                  validate: (value) => Number(value) !== 0 || 'La variation ne peut pas être nulle',
                })}
              />
              <FormError message={errors.quantityDelta?.message} />
            </div>
            <div>
              <Label htmlFor="reason">Motif</Label>
              <Select id="reason" {...register('reason')}>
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
            <Textarea id="notes" rows={2} {...register('notes')} />
          </div>

          {createAdjustmentMutation.isError && (
            <FormError
              message={getApiErrorMessage(createAdjustmentMutation.error, "Ajustement impossible")}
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
            {adjustments.map((adjustment) => (
              <Card key={adjustment.id} className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{adjustment.product.name}</p>
                  <p className="text-sm text-slate-500">
                    {REASON_LABELS[adjustment.reason]}
                    {adjustment.notes ? ` — ${adjustment.notes}` : ''} —{' '}
                    {new Date(adjustment.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <Badge variant={adjustment.quantityDelta < 0 ? 'danger' : 'success'}>
                  {adjustment.quantityDelta > 0 ? '+' : ''}
                  {adjustment.quantityDelta}
                </Badge>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
