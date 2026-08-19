import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRespondQuote, useVendorQuotes } from '@/hooks/useQuotes';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import type { Quote, QuoteStatus } from '@/types/api';

const STATUS_LABELS: Record<QuoteStatus, string> = {
  requested: 'À répondre',
  responded: 'Devis envoyé',
  accepted: 'Accepté par le client',
  rejected: 'Refusé par le client',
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

interface RespondFormValues {
  unitPrices: Record<string, string>;
  vendorMessage: string;
  validUntil: string;
}

function QuoteRequestCard({ quote }: { quote: Quote }): JSX.Element {
  const respondMutation = useRespondQuote();
  const [showForm, setShowForm] = useState(false);

  const { register, handleSubmit } = useForm<RespondFormValues>({
    defaultValues: { unitPrices: {}, vendorMessage: '', validUntil: '' },
  });

  const onRespond = (values: RespondFormValues): void => {
    respondMutation.mutate(
      {
        quoteId: quote.id,
        payload: {
          items: quote.items.map((item) => ({
            quoteItemId: item.id,
            unitPrice: Number(values.unitPrices[item.id]),
          })),
          vendorMessage: values.vendorMessage || undefined,
          validUntil: values.validUntil,
        },
      },
      { onSuccess: () => setShowForm(false) },
    );
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">{quote.buyer?.fullName ?? quote.buyerId}</p>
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

      {quote.buyerNotes && <p className="text-sm text-slate-600">« {quote.buyerNotes} »</p>}

      {quote.status === 'requested' && !showForm && (
        <Button size="sm" onClick={() => setShowForm(true)}>
          Répondre
        </Button>
      )}

      {quote.status === 'requested' && showForm && (
        <form onSubmit={handleSubmit(onRespond)} className="space-y-3 border-t border-slate-100 pt-3" noValidate>
          {quote.items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center gap-2">
              <span className="w-56 text-sm text-slate-700">
                {item.quantity} × {item.productName}
              </span>
              <Input
                type="number"
                placeholder="Prix unitaire (FCFA)"
                className="w-48"
                {...register(`unitPrices.${item.id}` as const, { required: true })}
              />
            </div>
          ))}
          <div>
            <Label htmlFor={`validUntil-${quote.id}`}>Valable jusqu'au</Label>
            <Input id={`validUntil-${quote.id}`} type="date" {...register('validUntil', { required: true })} />
          </div>
          <div>
            <Label htmlFor={`vendorMessage-${quote.id}`}>Message (optionnel)</Label>
            <Input id={`vendorMessage-${quote.id}`} {...register('vendorMessage')} />
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={respondMutation.isPending}>
              {respondMutation.isPending ? 'Envoi...' : 'Envoyer le devis'}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setShowForm(false)}>
              Annuler
            </Button>
          </div>
          {respondMutation.isError && (
            <FormError message={getApiErrorMessage(respondMutation.error, 'Envoi impossible')} />
          )}
        </form>
      )}
    </Card>
  );
}

export function VendorQuotesPage(): JSX.Element {
  const { data: quotes, isLoading } = useVendorQuotes();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Demandes de devis</h1>
        <p className="text-slate-600">Répondez aux demandes de devis de vos clients.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !quotes || quotes.items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucune demande de devis pour l'instant.</Card>
      ) : (
        <div className="space-y-3">
          {quotes.items.map((quote) => (
            <QuoteRequestCard key={quote.id} quote={quote} />
          ))}
        </div>
      )}
    </div>
  );
}
