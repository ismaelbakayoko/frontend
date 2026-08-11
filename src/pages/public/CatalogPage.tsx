import { useState } from 'react';
import { useCategories } from '@/hooks/useCategories';
import { useProductList } from '@/hooks/useCatalog';
import { ProductCard } from '@/components/product/ProductCard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import type { Category } from '@/types/api';

function flattenCategories(categories: Category[]): { id: number; label: string }[] {
  const result: { id: number; label: string }[] = [];
  for (const root of categories) {
    result.push({ id: root.id, label: root.name });
    for (const child of root.children ?? []) {
      result.push({ id: child.id, label: `— ${child.name}` });
    }
  }
  return result;
}

export function CatalogPage(): JSX.Element {
  const { data: categories } = useCategories();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [city, setCity] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useProductList({
    page,
    limit: 20,
    search: search || undefined,
    categoryId: categoryId ? Number(categoryId) : undefined,
    city: city || undefined,
  });

  const categoryOptions = flattenCategories(categories ?? []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Catalogue</h1>
        <p className="text-slate-600">Comparez les matériaux disponibles chez les quincailleries partenaires.</p>
      </div>

      <Card className="grid gap-4 p-4 sm:grid-cols-4">
        <div>
          <Label htmlFor="search">Recherche</Label>
          <Input
            id="search"
            placeholder="Sac de ciment..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <div>
          <Label htmlFor="categoryId">Catégorie</Label>
          <Select
            id="categoryId"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Toutes</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="city">Ville</Label>
          <Input
            id="city"
            placeholder="Abidjan"
            value={city}
            onChange={(event) => {
              setCity(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </Card>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !data || data.items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucun produit trouvé.</Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {data.meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
              >
                Précédent
              </Button>
              <span className="text-sm text-slate-500">
                Page {data.meta.page} / {data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((value) => value + 1)}
              >
                Suivant
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
