import { useState } from 'react';
import { useBuyerOrders } from '@/hooks/useOrders';
import { useCreateReview } from '@/hooks/useReviews';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { StarRatingInput } from '@/components/product/StarRating';
import { getApiErrorMessage } from '@/lib/errors';
import type { OrderItem, OrderVendorSubOrder, VendorOrderStatus } from '@/types/api';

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

export function BuyerOrdersPage(): JSX.Element {
  const { data: orders, isLoading } = useBuyerOrders();

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Mes commandes</h1>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !orders || orders.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucune commande pour l'instant.</Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="space-y-3">
              <p className="text-sm text-slate-500">
                Commande du {new Date(order.createdAt).toLocaleDateString('fr-FR')} —{' '}
                {order.totalAmount.toLocaleString('fr-FR')} FCFA
              </p>
              {order.vendorOrders.map((vendorOrder) => (
                <VendorSubOrderCard key={vendorOrder.id} vendorOrder={vendorOrder} />
              ))}
            </div>
          ))}
        </div>
      )}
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
