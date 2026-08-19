import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useCategories, useCreateCategory, useRemoveCategory, useUpdateCategory } from '@/hooks/useCategories';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { getApiErrorMessage } from '@/lib/errors';
import type { Category } from '@/types/api';

interface CategoryFormValues {
  name: string;
  slug: string;
  parentId: number | '';
  iconUrl: string;
}

const emptyValues: CategoryFormValues = { name: '', slug: '', parentId: '', iconUrl: '' };

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Aplatit l'arbre pour le select "catégorie parente" (profondeur illimitée, voir CategoriesService
// côté backend), avec une indentation qui reflète le niveau de chaque catégorie.
function flattenForSelect(categories: Category[], depth = 0): { category: Category; depth: number }[] {
  return categories.flatMap((category) => [
    { category, depth },
    ...flattenForSelect(category.children ?? [], depth + 1),
  ]);
}

// Vérifie que `candidateId` n'est pas dans le sous-arbre de `excludedId`, pour ne pas proposer
// dans le select un parent qui créerait un cycle (le backend refuse déjà, mais autant ne pas
// afficher une option vouée à échouer).
function isDescendantOf(categories: Category[], excludedId: number, candidateId: number): boolean {
  const excluded = categories
    .flatMap((category) => flattenForSelect([category]))
    .find(({ category }) => category.id === excludedId)?.category;
  if (!excluded) return false;
  return flattenForSelect(excluded.children ?? []).some(({ category }) => category.id === candidateId);
}

export function AdminCategoriesPage(): JSX.Element {
  const { data: categories, isLoading } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const removeMutation = useRemoveCategory();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (editingCategory) {
      reset({
        name: editingCategory.name,
        slug: editingCategory.slug,
        parentId: editingCategory.parentId ?? '',
        iconUrl: editingCategory.iconUrl ?? '',
      });
    }
  }, [editingCategory, reset]);

  const rootCategories = categories ?? [];
  const parentOptions = flattenForSelect(rootCategories).filter(
    ({ category }) =>
      category.id !== editingCategory?.id &&
      !(editingCategory && isDescendantOf(rootCategories, editingCategory.id, category.id)),
  );
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const onSubmit = (values: CategoryFormValues): void => {
    const payload = {
      name: values.name,
      slug: values.slug,
      parentId: values.parentId === '' ? undefined : Number(values.parentId),
      iconUrl: values.iconUrl || undefined,
    };

    const onDone = (): void => {
      setEditingCategory(null);
      reset(emptyValues);
    };

    if (editingCategory) {
      updateMutation.mutate(
        { categoryId: editingCategory.id, payload },
        { onSuccess: () => { onDone(); toast.success('Catégorie mise à jour'); } },
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => { onDone(); toast.success('Catégorie créée'); },
      });
    }
  };

  const cancelEdit = (): void => {
    setEditingCategory(null);
    reset(emptyValues);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Catégories</h1>
        <p className="text-slate-600">Organisez l'arborescence du catalogue.</p>
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>{editingCategory ? 'Modifier la catégorie' : 'Ajouter une catégorie'}</CardTitle>
          <CardDescription>
            Une catégorie racine, ou une sous-catégorie de n'importe quelle catégorie existante.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                {...register('name', {
                  required: 'Le nom est requis',
                  onChange: (event) => setValue('slug', slugify(event.target.value)),
                })}
              />
              <FormError message={errors.name?.message} />
            </div>
            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" {...register('slug', { required: 'Le slug est requis' })} />
              <FormError message={errors.slug?.message} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="parentId">Catégorie parente (optionnel)</Label>
              <Select id="parentId" {...register('parentId')}>
                <option value="">Aucune (catégorie racine)</option>
                {parentOptions.map(({ category, depth }) => (
                  <option key={category.id} value={category.id}>
                    {'—'.repeat(depth)} {category.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="iconUrl">URL d'icône (optionnel)</Label>
              <Input id="iconUrl" {...register('iconUrl')} />
            </div>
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
              {editingCategory ? 'Enregistrer' : 'Ajouter'}
            </Button>
            {editingCategory && (
              <Button type="button" variant="outline" onClick={cancelEdit}>
                Annuler
              </Button>
            )}
          </div>
        </form>
      </Card>

      <section className="space-y-2">
        {isLoading ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : rootCategories.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucune catégorie.</Card>
        ) : (
          rootCategories.map((category) => (
            <CategoryTree
              key={category.id}
              category={category}
              depth={0}
              onEdit={setEditingCategory}
              onRemove={setCategoryToDelete}
              isRemoving={removeMutation.isPending}
            />
          ))
        )}
      </section>

      <ConfirmDialog
        open={categoryToDelete !== null}
        onOpenChange={(open) => !open && setCategoryToDelete(null)}
        variant="danger"
        title="Supprimer cette catégorie ?"
        description={`« ${categoryToDelete?.name ?? ''} » sera retirée de l'arborescence. Les sous-catégories ou produits qui en dépendent doivent d'abord être déplacés.`}
        confirmLabel="Supprimer"
        isConfirming={removeMutation.isPending}
        onConfirm={() => {
          if (!categoryToDelete) return;
          removeMutation.mutate(categoryToDelete.id, {
            onSuccess: () => {
              setCategoryToDelete(null);
              toast.success('Catégorie supprimée');
            },
            onError: (error) => {
              setCategoryToDelete(null);
              toast.error(getApiErrorMessage(error, 'Suppression impossible'));
            },
          });
        }}
      />
    </div>
  );
}

function CategoryTree({
  category,
  depth,
  onEdit,
  onRemove,
  isRemoving,
}: {
  category: Category;
  depth: number;
  onEdit: (category: Category) => void;
  onRemove: (category: Category) => void;
  isRemoving: boolean;
}): JSX.Element {
  return (
    <div className="space-y-2" style={{ marginLeft: depth > 0 ? 24 : 0 }}>
      <Card className="flex items-center justify-between gap-4">
        <p className="font-medium text-slate-900">{category.name}</p>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => onEdit(category)}>
            Modifier
          </Button>
          <Button size="sm" variant="danger" disabled={isRemoving} onClick={() => onRemove(category)}>
            Supprimer
          </Button>
        </div>
      </Card>
      {(category.children ?? []).map((child) => (
        <CategoryTree
          key={child.id}
          category={child}
          depth={depth + 1}
          onEdit={onEdit}
          onRemove={onRemove}
          isRemoving={isRemoving}
        />
      ))}
    </div>
  );
}
