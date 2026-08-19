import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Anvil,
  CreditCard,
  Droplets,
  Grid2x2,
  HardHat,
  Layers,
  Package,
  Paintbrush,
  Search,
  ShieldCheck,
  ShoppingBag,
  TreePine,
  Truck,
  Wrench,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useCategories } from '@/hooks/useCategories';
import { useProductList } from '@/hooks/useCatalog';
import { ProductCard } from '@/components/product/ProductCard';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { ProductSort } from '@/services/catalog.service';
import type { Category } from '@/types/api';

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'relevance', label: 'Pertinence' },
  { value: 'newest', label: 'Plus récents' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
];

// Icônes par slug de catégorie (voir prisma/seed.ts pour la liste de référence) — Package sert de
// repli pour toute catégorie ajoutée depuis l'admin sans icône dédiée ici.
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'gros-oeuvre': HardHat,
  'ciment-beton': Layers,
  'fer-metallurgie': Anvil,
  plomberie: Droplets,
  electricite: Zap,
  'peinture-finition': Paintbrush,
  'carrelage-revetement': Grid2x2,
  'menuiserie-bois': TreePine,
  outillage: Wrench,
  'quincaillerie-generale': ShoppingBag,
};

const TRUST_ITEMS: { icon: LucideIcon; label: string; description: string }[] = [
  {
    icon: ShieldCheck,
    label: 'Boutiques vérifiées',
    description: 'Chaque quincaillerie est validée par notre équipe avant de vendre.',
  },
  {
    icon: Truck,
    label: 'Livraison ou retrait',
    description: 'Faites-vous livrer ou récupérez votre commande en magasin.',
  },
  {
    icon: CreditCard,
    label: 'Paiement flexible',
    description: 'Mobile money (Orange, MTN, Wave) ou paiement à la livraison.',
  },
];

// Aplatit l'arbre pour permettre de filtrer directement sur une sous-catégorie (ex. "Ciment &
// Béton") sans perdre les catégories racines qui ont aussi leurs propres produits (ex. "Gros
// œuvre" — voir products.service.ts côté backend : le filtre categoryId est un match exact,
// pas une recherche par sous-arbre).
function flattenCategories(categories: Category[]): Category[] {
  return categories.flatMap((root) => [root, ...(root.children ?? [])]);
}

export function CatalogPage(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const { data: categories } = useCategories();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [city, setCity] = useState('');
  const [sort, setSort] = useState<ProductSort>('relevance');
  const [page, setPage] = useState(1);

  // Recherche en temps réel : la soumission du formulaire (onSearchSubmit) reste possible pour
  // valider immédiatement sans attendre le debounce.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const { data, isLoading } = useProductList({
    page,
    limit: 20,
    search: search || undefined,
    categoryId: categoryId ?? undefined,
    city: city || undefined,
    sort,
  });

  const categoryOptions = flattenCategories(categories ?? []);
  const selectedCategory = categoryOptions.find((category) => category.id === categoryId);
  const hasActiveFilters = Boolean(search || categoryId || city);

  const onSearchSubmit = (event: FormEvent): void => {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const toggleCategory = (id: number): void => {
    setCategoryId((current) => (current === id ? null : id));
    setPage(1);
  };

  const clearFilters = (): void => {
    setSearchInput('');
    setSearch('');
    setCategoryId(null);
    setCity('');
    setSort('relevance');
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            Côte d'Ivoire · Abidjan
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Tous les matériaux de construction, comparés en un clic
          </h1>
          <p className="mt-2 text-sm text-primary-50 sm:text-base">
            Parcourez les produits de dizaines de quincailleries partenaires — aucun compte requis pour regarder.
          </p>

          <form onSubmit={onSearchSubmit} className="mx-auto mt-6 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                placeholder="Sac de ciment, peinture, fer à béton..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="h-12 rounded-full border-0 bg-white pl-10 pr-4 text-sm text-slate-900 shadow-sm focus-visible:ring-2 focus-visible:ring-white"
              />
            </div>
            <Button type="submit" size="lg" className="shrink-0 rounded-full bg-slate-900 hover:bg-slate-800">
              Rechercher
            </Button>
          </form>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-white/10" />
      </section>

      {categoryOptions.length > 0 && (
        <section className="flex gap-3 overflow-x-auto pb-1">
          {categoryOptions.map((category) => {
            const Icon = CATEGORY_ICONS[category.slug] ?? Package;
            const isActive = categoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => toggleCategory(category.id)}
                className={cn(
                  'flex w-24 shrink-0 flex-col items-center gap-2 rounded-xl border p-3 text-center transition-colors',
                  isActive
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-primary-200 hover:bg-primary-50/60',
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full',
                    isActive ? 'bg-primary-100' : 'bg-slate-100',
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="line-clamp-2 text-xs font-medium leading-tight">{category.name}</span>
              </button>
            );
          })}
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {TRUST_ITEMS.map(({ icon: Icon, label, description }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-slate-900">{label}</p>
              <p className="text-xs text-slate-500">{description}</p>
            </div>
          </div>
        ))}
      </section>

      {!user && (
        <Card className="flex flex-col items-start justify-between gap-4 border-primary-100 bg-primary-50 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Vous gérez une quincaillerie ou un magasin de matériaux ?</CardTitle>
            <CardDescription className="mt-1">
              Créez votre boutique et commencez à vendre en ligne, sans commission au lancement.
            </CardDescription>
          </div>
          <Button asChild className="shrink-0">
            <Link to="/register">Je vends des matériaux</Link>
          </Button>
        </Card>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {[selectedCategory?.name, search && `« ${search} »`].filter(Boolean).join(' — ') || 'Tous les produits'}
            </h2>
            {data && (
              <p className="text-sm text-slate-500">
                {data.meta.total} produit{data.meta.total > 1 ? 's' : ''}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as ProductSort)}
              className="w-auto"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input
              placeholder="Filtrer par ville"
              value={city}
              onChange={(event) => {
                setCity(event.target.value);
                setPage(1);
              }}
              className="w-40"
            />
            {hasActiveFilters && (
              <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4" /> Réinitialiser
              </Button>
            )}
          </div>
        </div>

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
      </section>
    </div>
  );
}
