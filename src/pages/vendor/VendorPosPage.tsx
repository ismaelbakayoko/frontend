import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { useMyProducts } from '@/hooks/useProducts';
import { useCreateCustomer, useCreateSale, useCustomers, usePosSales } from '@/hooks/usePos';
import { useGenerateInvoiceForPosSale } from '@/hooks/useInvoices';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import type { PosPaymentMethod } from '@/types/api';

const PAYMENT_METHODS: { value: PosPaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Espèces' },
  { value: 'orange_money', label: 'Orange Money' },
  { value: 'wave', label: 'Wave' },
  { value: 'mtn', label: 'MTN Money' },
  { value: 'other', label: 'Autre' },
];

interface SaleFormValues {
  items: { productId: string; quantity: number }[];
  paymentMethod: PosPaymentMethod;
  customerId: string;
  notes: string;
}

function isForbidden(error: unknown): boolean {
  return error instanceof AxiosError && error.response?.status === 403;
}

export function VendorPosPage(): JSX.Element {
  const navigate = useNavigate();
  const { data: products } = useMyProducts();
  const { data: sales, isLoading: isLoadingSales, isError: isSalesError, error: salesError } =
    usePosSales();
  const { data: customers } = useCustomers();
  const createSaleMutation = useCreateSale();
  const createCustomerMutation = useCreateCustomer();
  const generateInvoiceMutation = useGenerateInvoiceForPosSale();

  const [newCustomerName, setNewCustomerName] = useState('');

  const {
    register,
    control,
    handleSubmit,
    reset,
  } = useForm<SaleFormValues>({
    defaultValues: { items: [{ productId: '', quantity: 1 }], paymentMethod: 'cash', customerId: '', notes: '' },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  if (isSalesError && isForbidden(salesError)) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Fonctionnalité premium</CardTitle>
        <CardDescription className="mt-1">
          Le point de vente (caisse) nécessite un abonnement premium actif.
        </CardDescription>
      </Card>
    );
  }

  const activeProducts = products?.filter((product) => product.isActive) ?? [];

  const onSubmit = (values: SaleFormValues): void => {
    createSaleMutation.mutate(
      {
        items: values.items
          .filter((item) => item.productId)
          .map((item) => ({ productId: item.productId, quantity: Number(item.quantity) })),
        paymentMethod: values.paymentMethod,
        customerId: values.customerId || undefined,
        notes: values.notes || undefined,
      },
      {
        onSuccess: () =>
          reset({ items: [{ productId: '', quantity: 1 }], paymentMethod: 'cash', customerId: '', notes: '' }),
      },
    );
  };

  const onAddCustomer = (): void => {
    if (!newCustomerName.trim()) return;
    createCustomerMutation.mutate(
      { name: newCustomerName.trim() },
      { onSuccess: () => setNewCustomerName('') },
    );
  };

  const onGenerateInvoice = (saleId: string): void => {
    generateInvoiceMutation.mutate(saleId, {
      onSuccess: (invoice) => navigate(`/vendor/invoices/${invoice.id}`),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Point de vente</h1>
        <p className="text-slate-600">Enregistrez les ventes réalisées directement en boutique.</p>
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>Nouvelle vente</CardTitle>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex flex-wrap items-end gap-2">
                <div className="flex-1 min-w-[200px]">
                  <Label>Produit</Label>
                  <Select {...register(`items.${index}.productId` as const, { required: true })}>
                    <option value="">Sélectionner...</option>
                    {activeProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} ({product.price.toLocaleString('fr-FR')} FCFA, stock : {product.stockQuantity})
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
              + Ajouter une ligne
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
              <Label htmlFor="customerId">Client (optionnel)</Label>
              <Select id="customerId" {...register('customerId')}>
                <option value="">Client de passage</option>
                {customers?.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="newCustomer">Nouveau client (optionnel)</Label>
              <Input
                id="newCustomer"
                placeholder="Nom du client"
                value={newCustomerName}
                onChange={(event) => setNewCustomerName(event.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAddCustomer}
              disabled={createCustomerMutation.isPending}
            >
              Ajouter au carnet
            </Button>
          </div>

          <div>
            <Label htmlFor="notes">Notes (optionnel)</Label>
            <Input id="notes" {...register('notes')} />
          </div>

          {createSaleMutation.isError && (
            <FormError
              message={getApiErrorMessage(createSaleMutation.error, "Enregistrement de la vente impossible")}
            />
          )}

          <Button type="submit" disabled={createSaleMutation.isPending}>
            {createSaleMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
            {createSaleMutation.isPending ? 'Enregistrement...' : 'Enregistrer la vente'}
          </Button>
        </form>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Ventes récentes</h2>
        {isLoadingSales ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : !sales || sales.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucune vente enregistrée.</Card>
        ) : (
          <div className="space-y-2">
            {sales.map((sale) => (
              <Card key={sale.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">
                    {sale.totalAmount.toLocaleString('fr-FR')} FCFA — {sale.items.length} article(s)
                  </p>
                  <p className="text-sm text-slate-500">
                    {sale.customer?.name ?? 'Client de passage'} —{' '}
                    {new Date(sale.createdAt).toLocaleString('fr-FR')}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={generateInvoiceMutation.isPending}
                  onClick={() => onGenerateInvoice(sale.id)}
                >
                  Facture
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
