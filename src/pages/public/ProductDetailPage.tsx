import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useProduct } from '@/hooks/useCatalog';
import { useProductReviews } from '@/hooks/useReviews';
import { useAddCartItem } from '@/hooks/useCart';
import { Card, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { StarRating } from '@/components/product/StarRating';
import { getApiErrorMessage } from '@/lib/errors';

export function ProductDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { data: product, isLoading, isError } = useProduct(id);
  const { data: reviews } = useProductReviews(id);
  const addToCartMutation = useAddCartItem();
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (isError || !product) {
    return <Card className="mx-auto max-w-md text-center text-sm text-danger-600">Produit introuvable.</Card>;
  }

  const averageRating =
    reviews && reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

  const onAddToCart = (): void => {
    if (!user) {
      navigate('/login');
      return;
    }
    addToCartMutation.mutate({ productId: product.id, quantity });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-xl bg-slate-100">
          {product.images[0] ? (
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">Pas d'image</div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
            {product.vendor && (
              <Link to={`/vendors/${product.vendor.id}`} className="text-sm text-primary-600 hover:underline">
                Vendu par {product.vendor.shopName}
              </Link>
            )}
          </div>

          {reviews && reviews.length > 0 && (
            <div className="flex items-center gap-2">
              <StarRating value={averageRating} />
              <span className="text-sm text-slate-500">({reviews.length} avis)</span>
            </div>
          )}

          <div className="flex items-center gap-3">
            <p className="text-2xl font-bold text-slate-900">{product.price.toLocaleString('fr-FR')} FCFA</p>
            {product.comparePrice && (
              <p className="text-slate-400 line-through">{product.comparePrice.toLocaleString('fr-FR')} FCFA</p>
            )}
            {product.stockStatus !== 'in_stock' && (
              <Badge variant={product.stockStatus === 'out_of_stock' ? 'danger' : 'warning'}>
                {product.stockStatus === 'out_of_stock' ? 'Rupture de stock' : 'Stock faible'}
              </Badge>
            )}
          </div>

          {product.description && <p className="text-slate-600">{product.description}</p>}

          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              className="w-20"
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))}
            />
            <Button
              onClick={onAddToCart}
              disabled={product.stockStatus === 'out_of_stock' || addToCartMutation.isPending}
            >
              {addToCartMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
              Ajouter au panier
            </Button>
          </div>

          {addToCartMutation.isError && (
            <p className="text-sm text-danger-600">
              {getApiErrorMessage(addToCartMutation.error, "Impossible d'ajouter ce produit")}
            </p>
          )}
          {addToCartMutation.isSuccess && (
            <p className="text-sm text-success-600">Produit ajouté au panier.</p>
          )}
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Avis clients</h2>
        {!reviews || reviews.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucun avis pour l'instant.</Card>
        ) : (
          <div className="space-y-2">
            {reviews.map((review) => (
              <Card key={review.id}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{review.buyer.fullName}</p>
                    <StarRating value={review.rating} />
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(review.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                {review.comment && <CardDescription className="mt-2">{review.comment}</CardDescription>}
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
