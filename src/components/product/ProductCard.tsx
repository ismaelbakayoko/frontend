import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/types/api';

const STOCK_LABELS = { in_stock: null, low_stock: 'Stock faible', out_of_stock: 'Rupture' } as const;

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps): JSX.Element {
  const stockLabel = STOCK_LABELS[product.stockStatus];
  const discountPercent =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
      : null;

  return (
    <Card className="group flex flex-col gap-3 p-4 transition-shadow hover:shadow-md">
      <Link to={`/products/${product.id}`} className="relative block">
        <div className="aspect-square overflow-hidden rounded-lg bg-slate-100">
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
              Pas d'image
            </div>
          )}
        </div>
        {discountPercent && (
          <Badge variant="danger" className="absolute left-2 top-2">
            -{discountPercent}%
          </Badge>
        )}
      </Link>

      <div className="space-y-1">
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 font-medium text-slate-900 group-hover:text-primary-700 group-hover:underline"
        >
          {product.name}
        </Link>
        {product.vendor && (
          <p className="truncate text-xs text-slate-500">
            {product.vendor.shopName}
            {product.vendor.city && ` · ${product.vendor.city}`}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900">{product.price.toLocaleString('fr-FR')} FCFA</p>
          {product.comparePrice && (
            <p className="text-xs text-slate-400 line-through">
              {product.comparePrice.toLocaleString('fr-FR')} FCFA
            </p>
          )}
        </div>
        {stockLabel && (
          <Badge variant={product.stockStatus === 'out_of_stock' ? 'danger' : 'warning'}>
            {stockLabel}
          </Badge>
        )}
      </div>
    </Card>
  );
}
