import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCategories, useCreateCategory, useRemoveCategory, useUpdateCategory } from '@/hooks/useCategories';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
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

export function AdminCategoriesPage(): JSX.Element {
  const { data: categories, isLoading } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const removeMutation = useRemoveCategory();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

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
      updateMutation.mutate({ categoryId: editingCategory.id, payload }, { onSuccess: onDone });
    } else {
      createMutation.mutate(payload, { onSuccess: onDone });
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
          <CardDescription>Deux niveaux : catégories racines et sous-catégories.</CardDescription>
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
                {rootCategories
                  .filter((category) => category.id !== editingCategory?.id)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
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
            <div key={category.id} className="space-y-2">
              <CategoryRow
                category={category}
                onEdit={setEditingCategory}
                onRemove={(id) => removeMutation.mutate(id)}
                isRemoving={removeMutation.isPending}
              />
              {(category.children ?? []).map((child) => (
                <div key={child.id} className="ml-6">
                  <CategoryRow
                    category={child}
                    onEdit={setEditingCategory}
                    onRemove={(id) => removeMutation.mutate(id)}
                    isRemoving={removeMutation.isPending}
                  />
                </div>
              ))}
            </div>
          ))
        )}
      </section>
    </div>
  );
}

function CategoryRow({
  category,
  onEdit,
  onRemove,
  isRemoving,
}: {
  category: Category;
  onEdit: (category: Category) => void;
  onRemove: (id: number) => void;
  isRemoving: boolean;
}): JSX.Element {
  return (
    <Card className="flex items-center justify-between gap-4">
      <p className="font-medium text-slate-900">{category.name}</p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => onEdit(category)}>
          Modifier
        </Button>
        <Button size="sm" variant="danger" disabled={isRemoving} onClick={() => onRemove(category.id)}>
          Supprimer
        </Button>
      </div>
    </Card>
  );
}
