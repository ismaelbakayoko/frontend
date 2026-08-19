import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useCategories } from '@/hooks/useCategories';
import {
  useCreateProduct,
  useMyProducts,
  useRemoveProduct,
  useToggleProductActive,
  useUpdateProduct,
} from '@/hooks/useProducts';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { getApiErrorMessage } from '@/lib/errors';
import type { Category, Product } from '@/types/api';

interface ProductFormValues {
  name: string;
  description: string;
  price: number;
  comparePrice: number | '';
  categoryId: number | '';
  stockQuantity: number;
  lowStockThreshold: number;
  images: string;
}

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

const emptyValues: ProductFormValues = {
  name: '',
  description: '',
  price: 0,
  comparePrice: '',
  categoryId: '',
  stockQuantity: 0,
  lowStockThreshold: 5,
  images: '',
};

export function VendorProductsPage(): JSX.Element {
  const { data: products, isLoading: isLoadingProducts } = useMyProducts();
  const { data: categories } = useCategories();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const toggleMutation = useToggleProductActive();
  const removeMutation = useRemoveProduct();

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (editingProduct) {
      reset({
        name: editingProduct.name,
        description: editingProduct.description ?? '',
        price: editingProduct.price,
        comparePrice: editingProduct.comparePrice ?? '',
        categoryId: editingProduct.categoryId,
        stockQuantity: editingProduct.stockQuantity,
        lowStockThreshold: editingProduct.lowStockThreshold,
        images: editingProduct.images.join(', '),
      });
    }
  }, [editingProduct, reset]);

  const categoryOptions = flattenCategories(categories ?? []);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const onSubmit = (values: ProductFormValues): void => {
    const payload = {
      name: values.name,
      description: values.description || undefined,
      price: Number(values.price),
      comparePrice: values.comparePrice === '' ? undefined : Number(values.comparePrice),
      categoryId: Number(values.categoryId),
      stockQuantity: Number(values.stockQuantity),
      lowStockThreshold: Number(values.lowStockThreshold),
      images: values.images
        ? values.images.split(',').map((url) => url.trim()).filter(Boolean)
        : [],
    };

    const onDone = (): void => {
      setEditingProduct(null);
      reset(emptyValues);
    };

    if (editingProduct) {
      updateMutation.mutate(
        { productId: editingProduct.id, payload },
        {
          onSuccess: () => {
            onDone();
            toast.success('Produit mis à jour');
          },
        },
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          onDone();
          toast.success('Produit ajouté au catalogue');
        },
      });
    }
  };

  const cancelEdit = (): void => {
    setEditingProduct(null);
    reset(emptyValues);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Produits</h1>
        <p className="text-slate-600">Ajoutez et gérez le catalogue de votre boutique.</p>
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>{editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}</CardTitle>
          <CardDescription>
            Les images sont des URLs Supabase Storage, séparées par des virgules.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="name">Nom</Label>
            <Input id="name" {...register('name', { required: 'Le nom est requis' })} />
            <FormError message={errors.name?.message} />
          </div>

          <div>
            <Label htmlFor="description">Description (optionnel)</Label>
            <Textarea id="description" rows={2} {...register('description')} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="price">Prix (FCFA)</Label>
              <Input
                id="price"
                type="number"
                {...register('price', { required: 'Le prix est requis', min: 1 })}
              />
              <FormError message={errors.price?.message} />
            </div>
            <div>
              <Label htmlFor="comparePrice">Prix barré (optionnel)</Label>
              <Input id="comparePrice" type="number" {...register('comparePrice')} />
            </div>
            <div>
              <Label htmlFor="categoryId">Catégorie</Label>
              <Select id="categoryId" {...register('categoryId', { required: 'Choisissez une catégorie' })}>
                <option value="">Sélectionner...</option>
                {categoryOptions.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </Select>
              <FormError message={errors.categoryId?.message} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="stockQuantity">Stock initial</Label>
              <Input
                id="stockQuantity"
                type="number"
                {...register('stockQuantity', { required: 'Le stock est requis', min: 0 })}
              />
              <FormError message={errors.stockQuantity?.message} />
            </div>
            <div>
              <Label htmlFor="lowStockThreshold">Seuil d'alerte</Label>
              <Input id="lowStockThreshold" type="number" {...register('lowStockThreshold')} />
            </div>
          </div>

          <div>
            <Label htmlFor="images">Images (URLs séparées par des virgules)</Label>
            <Input id="images" {...register('images')} />
          </div>

          {(createMutation.isError || updateMutation.isError) && (
            <FormError
              message={getApiErrorMessage(
                createMutation.error ?? updateMutation.error,
                'Enregistrement impossible',
              )}
            />
          )}

          <div className="flex gap-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Spinner className="h-4 w-4 text-current" />}
              {editingProduct ? 'Enregistrer les modifications' : 'Ajouter le produit'}
            </Button>
            {editingProduct && (
              <Button type="button" variant="outline" onClick={cancelEdit}>
                Annuler
              </Button>
            )}
          </div>
        </form>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Catalogue</h2>
        {isLoadingProducts ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : !products || products.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucun produit pour l'instant.</Card>
        ) : (
          <div className="space-y-2">
            {products.map((product) => (
              <Card key={product.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{product.name}</p>
                  <p className="text-sm text-slate-500">
                    {product.price.toLocaleString('fr-FR')} FCFA — Stock : {product.stockQuantity}
                    {product.category ? ` — ${product.category.name}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={product.isActive ? 'success' : 'neutral'}>
                    {product.isActive ? 'Actif' : 'Désactivé'}
                  </Badge>
                  <Button size="sm" variant="outline" onClick={() => setEditingProduct(product)}>
                    Modifier
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={toggleMutation.isPending}
                    onClick={() =>
                      toggleMutation.mutate(
                        { productId: product.id, isActive: !product.isActive },
                        {
                          onError: (error) =>
                            toast.error(getApiErrorMessage(error, 'Action impossible')),
                        },
                      )
                    }
                  >
                    {product.isActive ? 'Désactiver' : 'Activer'}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={removeMutation.isPending}
                    onClick={() => setProductToDelete(product)}
                  >
                    Supprimer
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={productToDelete !== null}
        onOpenChange={(open) => !open && setProductToDelete(null)}
        variant="danger"
        title="Supprimer ce produit ?"
        description={`« ${productToDelete?.name ?? ''} » sera définitivement retiré de votre catalogue. Cette action est irréversible.`}
        confirmLabel="Supprimer"
        isConfirming={removeMutation.isPending}
        onConfirm={() => {
          if (!productToDelete) return;
          removeMutation.mutate(productToDelete.id, {
            onSuccess: () => {
              setProductToDelete(null);
              toast.success('Produit supprimé');
            },
            onError: (error) => toast.error(getApiErrorMessage(error, 'Suppression impossible')),
          });
        }}
      />
    </div>
  );
}
