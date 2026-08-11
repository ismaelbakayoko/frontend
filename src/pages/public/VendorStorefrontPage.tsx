import { useParams } from 'react-router-dom';
import { useVendorPublicProfile, useVendorStorefrontProducts } from '@/hooks/useCatalog';
import { ProductCard } from '@/components/product/ProductCard';
import { Card, CardDescription } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';

const DAY_LABELS: Record<string, string> = {
  lundi: 'Lundi',
  mardi: 'Mardi',
  mercredi: 'Mercredi',
  jeudi: 'Jeudi',
  vendredi: 'Vendredi',
  samedi: 'Samedi',
  dimanche: 'Dimanche',
};

export function VendorStorefrontPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { data: vendor, isLoading: isLoadingVendor, isError } = useVendorPublicProfile(id);
  const { data: products, isLoading: isLoadingProducts } = useVendorStorefrontProducts(id);

  if (isLoadingVendor) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (isError || !vendor) {
    return <Card className="mx-auto max-w-md text-center text-sm text-danger-600">Boutique introuvable.</Card>;
  }

  return (
    <div className="space-y-8">
      {vendor.shopBannerUrl && (
        <div className="h-40 w-full overflow-hidden rounded-xl bg-slate-100 sm:h-56">
          <img src={vendor.shopBannerUrl} alt="" className="h-full w-full object-cover" />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        {vendor.shopLogoUrl && (
          <img src={vendor.shopLogoUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
        )}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{vendor.shopName}</h1>
          <p className="text-sm text-slate-500">
            {vendor.address}, {vendor.city}
          </p>
          {vendor.shopDescription && <CardDescription className="mt-1">{vendor.shopDescription}</CardDescription>}
        </div>
      </div>

      {vendor.openingHours && Object.keys(vendor.openingHours).length > 0 && (
        <Card className="max-w-sm p-4">
          <p className="mb-2 text-sm font-semibold text-slate-900">Horaires d'ouverture</p>
          <ul className="space-y-1 text-sm text-slate-600">
            {Object.entries(vendor.openingHours).map(([day, hours]) => (
              <li key={day} className="flex justify-between">
                <span>{DAY_LABELS[day] ?? day}</span>
                <span>{hours.closed ? 'Fermé' : `${hours.open ?? '—'} - ${hours.close ?? '—'}`}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Produits</h2>
        {isLoadingProducts ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : !products || products.items.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucun produit disponible.</Card>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
