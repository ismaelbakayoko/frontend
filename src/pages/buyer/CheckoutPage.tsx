import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCart } from '@/hooks/useCart';
import { useCreateOrder } from '@/hooks/useOrders';
import { useInitiatePayment } from '@/hooks/usePayment';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import type { DeliveryType, OrderPaymentMethod } from '@/types/api';

const PAYMENT_METHODS: { value: OrderPaymentMethod; label: string }[] = [
  { value: 'orange_money', label: 'Orange Money' },
  { value: 'mtn_money', label: 'MTN Mobile Money' },
  { value: 'wave', label: 'Wave' },
  { value: 'genuspay', label: 'GenusPay' },
];

interface CheckoutFormValues {
  deliveryType: DeliveryType;
  address: string;
  city: string;
  district: string;
  contactPhone: string;
  paymentMethod: OrderPaymentMethod;
  notes: string;
  promoCode: string;
}

export function CheckoutPage(): JSX.Element {
  const { data: items } = useCart();
  const createOrderMutation = useCreateOrder();
  const initiatePaymentMutation = useInitiatePayment();
  const [isRedirecting, setIsRedirecting] = useState(false);
  // Si le paiement échoue après création de la commande, on relance le paiement sur cette même
  // commande au clic suivant au lieu d'en recréer une (voir onSubmit) — évite les doublons.
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    defaultValues: { deliveryType: 'delivery', paymentMethod: 'orange_money' },
  });
  const deliveryType = watch('deliveryType');

  const total = items?.reduce((sum, item) => sum + item.product.price * item.quantity, 0) ?? 0;

  const payFor = (orderId: string): void => {
    setIsRedirecting(true);
    initiatePaymentMutation.mutate(orderId, {
      onSuccess: ({ checkoutUrl }) => {
        window.location.href = checkoutUrl;
      },
      onError: () => setIsRedirecting(false),
    });
  };

  const onSubmit = (values: CheckoutFormValues): void => {
    if (createdOrderId) {
      payFor(createdOrderId);
      return;
    }

    createOrderMutation.mutate(
      {
        deliveryType: values.deliveryType,
        deliveryAddress:
          values.deliveryType === 'delivery'
            ? {
                address: values.address,
                city: values.city,
                district: values.district || undefined,
                contactPhone: values.contactPhone || undefined,
              }
            : undefined,
        paymentMethod: values.paymentMethod,
        notes: values.notes || undefined,
        promoCode: values.promoCode || undefined,
      },
      {
        onSuccess: (order) => {
          setCreatedOrderId(order.id);
          payFor(order.id);
        },
      },
    );
  };

  if (!items || items.length === 0) {
    return <Card className="mx-auto max-w-md text-center text-sm text-slate-500">Votre panier est vide.</Card>;
  }

  const isSubmitting = createOrderMutation.isPending || initiatePaymentMutation.isPending || isRedirecting;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Finaliser la commande</h1>

      <Card className="p-6">
        <CardTitle className="mb-4">Votre commande</CardTitle>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-slate-700">
                {item.product.name} <span className="text-slate-400">× {item.quantity}</span>
              </span>
              <span className="shrink-0 font-medium text-slate-900">
                {(item.product.price * item.quantity).toLocaleString('fr-FR')} FCFA
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <CardTitle className="mb-4">Livraison</CardTitle>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" value="delivery" {...register('deliveryType')} /> Livraison
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" value="pickup" {...register('deliveryType')} /> Retrait en boutique
            </label>
          </div>

          {deliveryType === 'delivery' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  {...register('address', { required: deliveryType === 'delivery' })}
                />
                <FormError message={errors.address ? "L'adresse est requise" : undefined} />
              </div>
              <div>
                <Label htmlFor="city">Ville</Label>
                <Input id="city" {...register('city', { required: deliveryType === 'delivery' })} />
                <FormError message={errors.city ? 'La ville est requise' : undefined} />
              </div>
              <div>
                <Label htmlFor="district">Quartier (optionnel)</Label>
                <Input id="district" {...register('district')} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="contactPhone">Téléphone de contact (optionnel)</Label>
                <Input id="contactPhone" {...register('contactPhone')} />
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="paymentMethod">Moyen de paiement</Label>
            <Select id="paymentMethod" {...register('paymentMethod')}>
              {PAYMENT_METHODS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="notes">Notes (optionnel)</Label>
            <Input id="notes" {...register('notes')} />
          </div>

          <div>
            <Label htmlFor="promoCode">Code promo (optionnel)</Label>
            <Input id="promoCode" placeholder="RENTREE10" {...register('promoCode')} />
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-lg font-bold text-slate-900">Total : {total.toLocaleString('fr-FR')} FCFA</p>
          </div>

          {(createOrderMutation.isError || initiatePaymentMutation.isError) && (
            <FormError
              message={getApiErrorMessage(
                createOrderMutation.error ?? initiatePaymentMutation.error,
                'Impossible de finaliser la commande',
              )}
            />
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Spinner className="h-4 w-4 text-current" />}
            {isSubmitting
              ? 'Redirection vers le paiement...'
              : createdOrderId
                ? 'Réessayer le paiement'
                : 'Payer et confirmer'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
