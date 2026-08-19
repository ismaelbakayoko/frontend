import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useVendorProducts } from '@/hooks/useVendor';
import { useAcceptQuote, useConvertQuote, useCreateQuote, useMyQuotes, useRejectQuote } from '@/hooks/useQuotes';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { VendorSearchSelect } from '@/components/vendor/VendorSearchSelect';
import { getApiErrorMessage } from '@/lib/errors';
import type { DeliveryType, OrderPaymentMethod, Quote, QuoteStatus } from '@/types/api';

const STATUS_LABELS: Record<QuoteStatus, string> = {
  requested: 'En attente de réponse',
  responded: 'Devis reçu',
  accepted: 'Accepté',
  rejected: 'Refusé',
  expired: 'Expiré',
  converted: 'Converti en commande',
};

const STATUS_VARIANTS: Record<QuoteStatus, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  requested: 'warning',
  responded: 'primary',
  accepted: 'success',
  rejected: 'danger',
  expired: 'danger',
  converted: 'neutral',
};

interface NewQuoteFormValues {
  vendorId: string;
  items: { productId: string; quantity: number }[];
  buyerNotes: string;
}

function NewQuoteForm(): JSX.Element {
  const createMutation = useCreateQuote();
  const [selectedVendorName, setSelectedVendorName] = useState('');
  const { register, control, handleSubmit, watch, reset, setValue } = useForm<NewQuoteFormValues>({
    defaultValues: { vendorId: '', items: [{ productId: '', quantity: 1 }], buyerNotes: '' },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const vendorId = watch('vendorId');
  const { data: products } = useVendorProducts(vendorId || undefined);

  const onSubmit = (values: NewQuoteFormValues): void => {
    createMutation.mutate(
      {
        vendorId: values.vendorId,
        items: values.items
          .filter((item) => item.productId)
          .map((item) => ({ productId: item.productId, quantity: Number(item.quantity) })),
        buyerNotes: values.buyerNotes || undefined,
      },
      {
        onSuccess: () => {
          reset({ vendorId: '', items: [{ productId: '', quantity: 1 }], buyerNotes: '' });
          setSelectedVendorName('');
        },
      },
    );
  };

  return (
    <Card className="p-6">
      <CardHeader>
        <CardTitle>Nouvelle demande de devis</CardTitle>
        <CardDescription>Un devis ne concerne qu'une seule boutique.</CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label>Boutique</Label>
          {selectedVendorName ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <span className="text-slate-900">{selectedVendorName}</span>
              <button
                type="button"
                className="text-xs font-medium text-primary-600 hover:underline"
                onClick={() => {
                  setValue('vendorId', '');
                  setSelectedVendorName('');
                }}
              >
                Changer
              </button>
            </div>
          ) : (
            <VendorSearchSelect
              onSelect={(vendor) => {
                setValue('vendorId', vendor.id);
                setSelectedVendorName(vendor.shopName);
              }}
            />
          )}
        </div>

        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex flex-wrap items-end gap-2">
              <div className="min-w-[200px] flex-1">
                <Label>Produit</Label>
                <Select {...register(`items.${index}.productId` as const, { required: true })}>
                  <option value="">Sélectionner...</option>
                  {products?.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="w-24">
                <Label>Qté</Label>
                <Input
                  type="number"
                  min={1}
                  {...register(`items.${index}.quantity` as const, { required: true, min: 1 })}
                />
              </div>
              {fields.length > 1 && (
                <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>
                  Retirer
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ productId: '', quantity: 1 })}
          >
            Ajouter un produit
          </Button>
        </div>

        <div>
          <Label htmlFor="buyerNotes">Notes (optionnel)</Label>
          <Input id="buyerNotes" {...register('buyerNotes')} />
        </div>

        {createMutation.isError && (
          <FormError message={getApiErrorMessage(createMutation.error, 'Demande impossible')} />
        )}

        <Button type="submit" disabled={createMutation.isPending || !vendorId}>
          {createMutation.isPending ? 'Envoi...' : 'Demander un devis'}
        </Button>
      </form>
    </Card>
  );
}

interface ConvertFormValues {
  deliveryType: DeliveryType;
  address: string;
  city: string;
  paymentMethod: OrderPaymentMethod;
}

function QuoteCard({ quote }: { quote: Quote }): JSX.Element {
  const acceptMutation = useAcceptQuote();
  const rejectMutation = useRejectQuote();
  const convertMutation = useConvertQuote();
  const [showConvertForm, setShowConvertForm] = useState(false);

  const { register, handleSubmit, watch } = useForm<ConvertFormValues>({
    defaultValues: { deliveryType: 'pickup', paymentMethod: 'orange_money' },
  });
  const deliveryType = watch('deliveryType');

  const onConvert = (values: ConvertFormValues): void => {
    convertMutation.mutate({
      quoteId: quote.id,
      payload: {
        deliveryType: values.deliveryType,
        deliveryAddress:
          values.deliveryType === 'delivery' ? { address: values.address, city: values.city } : undefined,
        paymentMethod: values.paymentMethod,
      },
    });
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">
            {quote.vendor?.shopName ?? quote.vendorId}
            {quote.totalAmount ? ` — ${quote.totalAmount.toLocaleString('fr-FR')} FCFA` : ''}
          </p>
          <p className="text-sm text-slate-500">{new Date(quote.createdAt).toLocaleString('fr-FR')}</p>
        </div>
        <Badge variant={STATUS_VARIANTS[quote.status]}>{STATUS_LABELS[quote.status]}</Badge>
      </div>

      <ul className="text-sm text-slate-600">
        {quote.items.map((item) => (
          <li key={item.id}>
            {item.quantity} × {item.productName}
            {item.unitPrice ? ` — ${item.unitPrice.toLocaleString('fr-FR')} FCFA/u` : ''}
          </li>
        ))}
      </ul>

      {quote.vendorMessage && <p className="text-sm text-slate-600">« {quote.vendorMessage} »</p>}

      {quote.status === 'responded' && (
        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          <Button size="sm" disabled={acceptMutation.isPending} onClick={() => acceptMutation.mutate(quote.id)}>
            Accepter
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={rejectMutation.isPending}
            onClick={() => rejectMutation.mutate({ quoteId: quote.id })}
          >
            Refuser
          </Button>
        </div>
      )}

      {quote.status === 'accepted' && !showConvertForm && (
        <div className="border-t border-slate-100 pt-3">
          <Button size="sm" onClick={() => setShowConvertForm(true)}>
            Convertir en commande
          </Button>
        </div>
      )}

      {quote.status === 'accepted' && showConvertForm && (
        <form onSubmit={handleSubmit(onConvert)} className="space-y-3 border-t border-slate-100 pt-3" noValidate>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" value="delivery" {...register('deliveryType')} /> Livraison
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" value="pickup" {...register('deliveryType')} /> Retrait en boutique
            </label>
          </div>
          {deliveryType === 'delivery' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input placeholder="Adresse" {...register('address', { required: deliveryType === 'delivery' })} />
              <Input placeholder="Ville" {...register('city', { required: deliveryType === 'delivery' })} />
            </div>
          )}
          <Select {...register('paymentMethod')}>
            <option value="orange_money">Orange Money</option>
            <option value="mtn_money">MTN Mobile Money</option>
            <option value="wave">Wave</option>
            <option value="genuspay">GenusPay</option>
          </Select>
          <Button type="submit" size="sm" disabled={convertMutation.isPending}>
            {convertMutation.isPending ? 'Confirmation...' : 'Confirmer la commande'}
          </Button>
          {convertMutation.isError && (
            <FormError message={getApiErrorMessage(convertMutation.error, 'Conversion impossible')} />
          )}
        </form>
      )}
    </Card>
  );
}

export function BuyerQuotesPage(): JSX.Element {
  const { data: quotes, isLoading } = useMyQuotes();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes devis</h1>
        <p className="text-slate-600">Demandez un devis à une boutique pour un achat en quantité.</p>
      </div>

      <NewQuoteForm />

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !quotes || quotes.items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucun devis pour l'instant.</Card>
      ) : (
        <div className="space-y-3">
          {quotes.items.map((quote) => (
            <QuoteCard key={quote.id} quote={quote} />
          ))}
        </div>
      )}
    </div>
  );
}
