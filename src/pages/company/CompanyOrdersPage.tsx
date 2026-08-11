import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/hooks/useAuth';
import { useCompanyOrders } from '@/hooks/useCompany';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import type { OrderPaymentStatus, VendorOrderStatus } from '@/types/api';

const PAYMENT_STATUS_LABELS: Record<OrderPaymentStatus, string> = {
  pending: 'Paiement en attente',
  paid: 'Payée',
  partially_refunded: 'Partiellement remboursée',
  fully_refunded: 'Remboursée',
};

const VENDOR_ORDER_STATUS_LABELS: Record<VendorOrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready: 'Prête',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

export function CompanyOrdersPage(): JSX.Element {
  const { data: profile, isLoading: isLoadingProfile } = useCurrentUser();
  const companyId = profile?.companyProfile?.id;
  const { data: orders, isLoading: isLoadingOrders } = useCompanyOrders(companyId);

  if (isLoadingProfile) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (!companyId) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Vous n'avez pas encore de compte entreprise</CardTitle>
        <CardDescription className="mt-1">
          Créez votre compte entreprise pour consulter l'historique de ses commandes.
        </CardDescription>
        <Button asChild className="mt-4">
          <Link to="/company/register">Créer mon compte entreprise</Link>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Commandes de l'entreprise</h1>
        <p className="text-slate-600">
          Historique consolidé des achats passés par vous-même et vos collaborateurs.
        </p>
      </div>

      {isLoadingOrders ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !orders || orders.items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">
          Aucune commande rattachée à l'entreprise pour l'instant.
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.items.map((order) => (
            <Card key={order.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">
                    Commande du {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                  <p className="text-sm text-slate-500">Passée par {order.buyer.fullName}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={order.paymentStatus === 'paid' ? 'success' : 'warning'}>
                    {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                  </Badge>
                  <span className="font-semibold text-slate-900">
                    {order.totalAmount.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                {order.vendorOrders.map((vendorOrder) => (
                  <div
                    key={vendorOrder.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-sm"
                  >
                    <span className="text-slate-700">{vendorOrder.vendor.shopName}</span>
                    <span className="text-slate-500">
                      {vendorOrder.subtotal.toLocaleString('fr-FR')} FCFA —{' '}
                      {VENDOR_ORDER_STATUS_LABELS[vendorOrder.status]}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
