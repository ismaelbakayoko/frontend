import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useBuyerOrders } from '@/hooks/useOrders';
import { useCreateReview } from '@/hooks/useReviews';
import { ProfileForm } from '@/components/account/ProfileForm';
import { DeliveryTrackingTimeline } from '@/components/delivery/DeliveryTrackingTimeline';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { StarRatingInput } from '@/components/product/StarRating';
import { getApiErrorMessage } from '@/lib/errors';
import type { Order, OrderItem, OrderVendorSubOrder, VendorOrderStatus } from '@/types/api';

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

// Statuts pour lesquels une sous-commande est encore active côté vendeur (à l'inverse d'un état
// final : livrée ou annulée). Une commande multi-boutiques est "en cours" dès qu'une seule de ses
// sous-commandes l'est encore.
const ACTIVE_STATUSES: VendorOrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready'];

function isOrderActive(order: Order): boolean {
  return order.vendorOrders.some((vendorOrder) => ACTIVE_STATUSES.includes(vendorOrder.status));
}

// Espace acheteur consolidé sur une seule page (profil, commandes en cours, historique), sans
// dashboard à sidebar — une simple page dans le chrome principal (MainLayout), comme un site
// e-commerce classique. Devenir vendeur ou gérer une entreprise reste possible via les cartes
// ci-dessous ; c'est uniquement à partir de là qu'un compte "grandit" vers un espace de gestion
// (voir DashboardLayout, réservé à vendor/company/admin).
export function BuyerDashboardPage(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const { data: orders, isLoading: isLoadingOrders } = useBuyerOrders();

  const currentOrders = orders?.filter(isOrderActive) ?? [];
  const pastOrders = orders?.filter((order) => !isOrderActive(order)) ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bonjour {user?.fullName?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-slate-600">Votre compte, vos commandes, tout sur une seule page.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Commandes en cours</h2>
              <Link
                to="/buyer/quotes"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                <FileText className="h-4 w-4" /> Mes devis
              </Link>
            </div>

            {isLoadingOrders ? (
              <div className="flex items-center gap-2 text-slate-500">
                <Spinner /> Chargement...
              </div>
            ) : currentOrders.length === 0 ? (
              <Card className="text-center text-sm text-slate-500">Aucune commande en cours.</Card>
            ) : (
              <div className="space-y-4">
                {currentOrders.map((order) => (
                  <OrderGroup key={order.id} order={order} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">Historique des commandes</h2>

            {isLoadingOrders ? (
              <div className="flex items-center gap-2 text-slate-500">
                <Spinner /> Chargement...
              </div>
            ) : pastOrders.length === 0 ? (
              <Card className="text-center text-sm text-slate-500">Aucune commande passée pour l'instant.</Card>
            ) : (
              <div className="space-y-4">
                {pastOrders.map((order) => (
                  <OrderGroup key={order.id} order={order} />
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <ProfileForm />

          <Card className="space-y-3 border-primary-100 bg-primary-50">
            <CardTitle>Vous gérez une quincaillerie ou un magasin de matériaux ?</CardTitle>
            <CardDescription>
              Créez votre boutique et commencez à vendre en ligne, sans commission au lancement.
            </CardDescription>
            <Button asChild className="w-full">
              <Link to="/vendor/register">Créer ma boutique</Link>
            </Button>
          </Card>

          <Card className="space-y-3">
            <CardTitle>Vous achetez pour le compte d'une entreprise ?</CardTitle>
            <CardDescription>
              Créez un compte entreprise pour rattacher vos achats professionnels, inviter vos
              collaborateurs et consulter un historique de commandes consolidé.
            </CardDescription>
            <Button asChild variant="outline" className="w-full">
              <Link to="/company">Espace entreprise</Link>
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function OrderGroup({ order }: { order: Order }): JSX.Element {
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        Commande du {new Date(order.createdAt).toLocaleDateString('fr-FR')} —{' '}
        {order.totalAmount.toLocaleString('fr-FR')} FCFA
      </p>
      {order.vendorOrders.map((vendorOrder) => (
        <VendorSubOrderCard key={vendorOrder.id} vendorOrder={vendorOrder} />
      ))}
    </div>
  );
}

function VendorSubOrderCard({ vendorOrder }: { vendorOrder: OrderVendorSubOrder }): JSX.Element {
  const reviewedProductIds = new Set(vendorOrder.productReviews.map((review) => review.productId));

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-slate-900">{vendorOrder.vendor.shopName}</p>
        <Badge variant={STATUS_VARIANTS[vendorOrder.status]}>{STATUS_LABELS[vendorOrder.status]}</Badge>
      </div>

      <ul className="space-y-3">
        {vendorOrder.orderItems.map((item) => (
          <li key={item.id} className="border-t border-slate-100 pt-3 first:border-0 first:pt-0">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-700">
                {item.quantity} × {item.productName}
              </span>
              <span className="text-slate-500">{item.subtotal.toLocaleString('fr-FR')} FCFA</span>
            </div>

            {vendorOrder.status === 'delivered' && !reviewedProductIds.has(item.productId) && (
              <ReviewForm vendorOrderId={vendorOrder.id} item={item} />
            )}
          </li>
        ))}
      </ul>

      {vendorOrder.status !== 'cancelled' && <DeliveryTrackingTimeline vendorOrderId={vendorOrder.id} />}
    </Card>
  );
}

function ReviewForm({ vendorOrderId, item }: { vendorOrderId: string; item: OrderItem }): JSX.Element {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const createReviewMutation = useCreateReview(item.productId);

  if (createReviewMutation.isSuccess) {
    return <p className="mt-2 text-sm text-success-600">Merci pour votre avis !</p>;
  }

  if (!isOpen) {
    return (
      <Button size="sm" variant="outline" className="mt-2" onClick={() => setIsOpen(true)}>
        Laisser un avis
      </Button>
    );
  }

  return (
    <div className="mt-2 space-y-2 rounded-lg border border-slate-100 p-3">
      <StarRatingInput value={rating} onChange={setRating} />
      <Textarea
        rows={2}
        placeholder="Votre commentaire (optionnel)"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      {createReviewMutation.isError && (
        <p className="text-sm text-danger-600">
          {getApiErrorMessage(createReviewMutation.error, 'Impossible de publier cet avis')}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={createReviewMutation.isPending}
          onClick={() =>
            createReviewMutation.mutate({ vendorOrderId, rating, comment: comment || undefined })
          }
        >
          {createReviewMutation.isPending ? 'Envoi...' : 'Publier'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setIsOpen(false)}>
          Annuler
        </Button>
      </div>
    </div>
  );
}
