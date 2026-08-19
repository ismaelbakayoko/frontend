import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useCreatePromotion, useMyPromotions, useRemovePromotion } from '@/hooks/usePromotions';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { getApiErrorMessage } from '@/lib/errors';
import type { Promotion, PromotionDiscountType } from '@/types/api';

interface PromotionFormValues {
  code: string;
  discountType: PromotionDiscountType;
  discountValue: number;
  minOrderAmount: string;
  startsAt: string;
  endsAt: string;
  usageLimit: string;
}

export function VendorPromotionsPage(): JSX.Element {
  const { data: promotions, isLoading } = useMyPromotions();
  const createMutation = useCreatePromotion();
  const removeMutation = useRemovePromotion();
  const [promotionToDelete, setPromotionToDelete] = useState<Promotion | null>(null);

  const { register, handleSubmit, reset } = useForm<PromotionFormValues>({
    defaultValues: { discountType: 'percentage' },
  });

  const onSubmit = (values: PromotionFormValues): void => {
    createMutation.mutate(
      {
        code: values.code.toUpperCase(),
        discountType: values.discountType,
        discountValue: Number(values.discountValue),
        minOrderAmount: values.minOrderAmount ? Number(values.minOrderAmount) : undefined,
        startsAt: values.startsAt,
        endsAt: values.endsAt,
        usageLimit: values.usageLimit ? Number(values.usageLimit) : undefined,
      },
      {
        onSuccess: () => {
          reset({ discountType: 'percentage' });
          toast.success('Promotion créée');
        },
      },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Promotions</h1>
        <p className="text-slate-600">Créez des codes promo applicables à vos produits.</p>
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>Nouvelle promotion</CardTitle>
          <CardDescription>
            S'applique à tous vos produits actifs pour toute commande contenant votre boutique.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="code">Code</Label>
              <Input id="code" placeholder="RENTREE10" {...register('code', { required: true })} />
            </div>
            <div>
              <Label htmlFor="discountType">Type de réduction</Label>
              <Select id="discountType" {...register('discountType')}>
                <option value="percentage">Pourcentage</option>
                <option value="fixed_amount">Montant fixe (FCFA)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="discountValue">Valeur</Label>
              <Input
                id="discountValue"
                type="number"
                {...register('discountValue', { required: true })}
              />
            </div>
            <div>
              <Label htmlFor="minOrderAmount">Montant minimum (optionnel)</Label>
              <Input id="minOrderAmount" type="number" {...register('minOrderAmount')} />
            </div>
            <div>
              <Label htmlFor="startsAt">Début</Label>
              <Input id="startsAt" type="date" {...register('startsAt', { required: true })} />
            </div>
            <div>
              <Label htmlFor="endsAt">Fin</Label>
              <Input id="endsAt" type="date" {...register('endsAt', { required: true })} />
            </div>
            <div>
              <Label htmlFor="usageLimit">Limite d'utilisation (optionnel)</Label>
              <Input id="usageLimit" type="number" {...register('usageLimit')} />
            </div>
          </div>

          {createMutation.isError && (
            <FormError message={getApiErrorMessage(createMutation.error, 'Création impossible')} />
          )}

          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Création...' : 'Créer la promotion'}
          </Button>
        </form>
      </Card>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !promotions || promotions.items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucune promotion pour l'instant.</Card>
      ) : (
        <div className="space-y-3">
          {promotions.items.map((promotion) => (
            <Card key={promotion.id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{promotion.code}</p>
                <p className="text-sm text-slate-500">
                  {promotion.discountType === 'percentage'
                    ? `${promotion.discountValue}%`
                    : `${promotion.discountValue.toLocaleString('fr-FR')} FCFA`}{' '}
                  — {new Date(promotion.startsAt).toLocaleDateString('fr-FR')} au{' '}
                  {new Date(promotion.endsAt).toLocaleDateString('fr-FR')} — {promotion.usageCount}
                  {promotion.usageLimit ? ` / ${promotion.usageLimit}` : ''} utilisation(s)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={promotion.isActive ? 'success' : 'neutral'}>
                  {promotion.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={removeMutation.isPending}
                  onClick={() => setPromotionToDelete(promotion)}
                >
                  Supprimer
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={promotionToDelete !== null}
        onOpenChange={(open) => !open && setPromotionToDelete(null)}
        variant="danger"
        title="Supprimer cette promotion ?"
        description={`Le code « ${promotionToDelete?.code ?? ''} » ne sera plus utilisable. Cette action est irréversible.`}
        confirmLabel="Supprimer"
        isConfirming={removeMutation.isPending}
        onConfirm={() => {
          if (!promotionToDelete) return;
          removeMutation.mutate(promotionToDelete.id, {
            onSuccess: () => {
              setPromotionToDelete(null);
              toast.success('Promotion supprimée');
            },
            onError: (error) => toast.error(getApiErrorMessage(error, 'Suppression impossible')),
          });
        }}
      />
    </div>
  );
}
