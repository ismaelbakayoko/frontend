import { useParams } from 'react-router-dom';
import { useInvoice } from '@/hooks/useInvoices';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface InvoiceLine {
  name: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export function VendorInvoicePage(): JSX.Element {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const { data: invoice, isLoading, isError } = useInvoice(invoiceId);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (isError || !invoice) {
    return <Card className="mx-auto max-w-md text-center text-sm text-danger-600">Facture introuvable.</Card>;
  }

  const isPosSale = invoice.sourceType === 'pos_sale';
  const lines: InvoiceLine[] = isPosSale
    ? (invoice.posSale?.items ?? []).map((item) => ({
        name: item.productName,
        unitPrice: item.productPrice,
        quantity: item.quantity,
        subtotal: item.subtotal,
      }))
    : (invoice.vendorOrder?.orderItems ?? []).map((item) => ({
        name: item.productName,
        unitPrice: item.productPrice,
        quantity: item.quantity,
        subtotal: item.subtotal,
      }));

  const total = isPosSale
    ? invoice.posSale?.totalAmount ?? 0
    : (invoice.vendorOrder?.subtotal ?? 0) + (invoice.vendorOrder?.deliveryFee ?? 0);

  const clientName = isPosSale
    ? invoice.posSale?.customer?.name ?? 'Client de passage'
    : invoice.vendorOrder?.order?.buyer.fullName ?? '—';
  const clientContact = isPosSale
    ? invoice.posSale?.customer?.phone ?? invoice.posSale?.customer?.email ?? ''
    : invoice.vendorOrder?.order?.buyer.phone ?? invoice.vendorOrder?.order?.buyer.email ?? '';

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
        }
      `}</style>

      <div className="no-print flex justify-end">
        <Button onClick={() => window.print()}>Imprimer / Enregistrer en PDF</Button>
      </div>

      <Card className="space-y-6 p-8">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            {invoice.vendor.shopLogoUrl && (
              <img src={invoice.vendor.shopLogoUrl} alt="" className="mb-2 h-12 object-contain" />
            )}
            <p className="text-lg font-bold text-slate-900">{invoice.vendor.shopName}</p>
            <p className="text-sm text-slate-500">
              {invoice.vendor.address}, {invoice.vendor.city}
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-slate-900">Facture {invoice.number}</p>
            <p className="text-sm text-slate-500">
              {new Date(invoice.issuedAt).toLocaleDateString('fr-FR')}
            </p>
            <p className="text-sm text-slate-500">
              {isPosSale ? 'Vente en boutique' : 'Commande en ligne'}
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-slate-500">Client</p>
          <p className="text-slate-900">{clientName}</p>
          {clientContact && <p className="text-sm text-slate-500">{clientContact}</p>}
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="py-2">Article</th>
              <th className="py-2 text-right">Prix unitaire</th>
              <th className="py-2 text-right">Qté</th>
              <th className="py-2 text-right">Sous-total</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={index} className="border-b border-slate-100">
                <td className="py-2 text-slate-900">{line.name}</td>
                <td className="py-2 text-right text-slate-600">
                  {line.unitPrice.toLocaleString('fr-FR')} FCFA
                </td>
                <td className="py-2 text-right text-slate-600">{line.quantity}</td>
                <td className="py-2 text-right text-slate-900">
                  {line.subtotal.toLocaleString('fr-FR')} FCFA
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end border-t border-slate-200 pt-4">
          <div className="text-right">
            <p className="text-sm text-slate-500">Total</p>
            <p className="text-xl font-bold text-slate-900">{total.toLocaleString('fr-FR')} FCFA</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
