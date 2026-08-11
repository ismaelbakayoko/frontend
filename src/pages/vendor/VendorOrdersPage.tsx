import { useNavigate } from 'react-router-dom';
import { useUpdateVendorOrderStatus, useVendorOrders } from '@/hooks/useVendorOrders';
import { useGenerateInvoiceForVendorOrder } from '@/hooks/useInvoices';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import type { VendorOrderStatus } from '@/types/api';
import type { UpdatableVendorOrderStatus } from '@/services/vendor-order.service';

const STATUS_LABELS: Record<VendorOrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready: 'Prête',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

const STATUS_VARIANTS: Record<VendorOrderStatus, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  pending: 'warning',
  confirmed: 'primary',
  preparing: 'primary',
  ready: 'primary',
  delivered: 'success',
  cancelled: 'danger',
};

const NEXT_STATUSES: UpdatableVendorOrderStatus[] = ['confirmed', 'preparing', 'ready', 'delivered'];

export function VendorOrdersPage(): JSX.Element {
  const navigate = useNavigate();
  const { data: orders, isLoading } = useVendorOrders();
  const updateStatusMutation = useUpdateVendorOrderStatus();
  const generateInvoiceMutation = useGenerateInvoiceForVendorOrder();

  const onGenerateInvoice = (vendorOrderId: string): void => {
    generateInvoiceMutation.mutate(vendorOrderId, {
      onSuccess: (invoice) => navigate(`/vendor/invoices/${invoice.id}`),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Commandes en ligne</h1>
        <p className="text-slate-600">Commandes reçues via la marketplace.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !orders || orders.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucune commande pour l'instant.</Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">
                    {order.subtotal.toLocaleString('fr-FR')} FCFA — {order.orderItems.length} article(s)
                  </p>
                  <p className="text-sm text-slate-500">
                    {new Date(order.createdAt).toLocaleString('fr-FR')}
                  </p>
                </div>
                <Badge variant={STATUS_VARIANTS[order.status]}>{STATUS_LABELS[order.status]}</Badge>
              </div>

              <ul className="text-sm text-slate-600">
                {order.orderItems.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.productName}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-2">
                {!['delivered', 'cancelled'].includes(order.status) && (
                  <Select
                    className="w-auto"
                    defaultValue=""
                    disabled={updateStatusMutation.isPending}
                    onChange={(event) => {
                      const status = event.target.value as UpdatableVendorOrderStatus;
                      if (status) {
                        updateStatusMutation.mutate({ vendorOrderId: order.id, status });
                      }
                    }}
                  >
                    <option value="">Changer le statut...</option>
                    {NEXT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </Select>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={generateInvoiceMutation.isPending}
                  onClick={() => onGenerateInvoice(order.id)}
                >
                  Facture
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
