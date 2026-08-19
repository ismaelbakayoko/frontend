import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Building2, Mail, Phone, Trash2, Truck, Wallet } from 'lucide-react';
import { useCreateSupplier, useRemoveSupplier, useSuppliers, useUpdateSupplier } from '@/hooks/useSuppliers';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { StatCard } from '@/components/ui/stat-card';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { PremiumFeatureGate } from '@/components/vendor/PremiumFeatureGate';
import { getApiErrorMessage, isForbidden } from '@/lib/errors';
import type { Supplier } from '@/types/api';

interface SupplierFormValues {
  name: string;
  phone: string;
  email: string;
  address: string;
}

const emptyValues: SupplierFormValues = { name: '', phone: '', email: '', address: '' };

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function VendorSuppliersPage(): JSX.Element {
  const suppliersQuery = useSuppliers();
  const createMutation = useCreateSupplier();
  const updateMutation = useUpdateSupplier();
  const removeMutation = useRemoveSupplier();
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierFormValues>({ defaultValues: emptyValues });

  useEffect(() => {
    if (editingSupplier) {
      reset({
        name: editingSupplier.name,
        phone: editingSupplier.phone ?? '',
        email: editingSupplier.email ?? '',
        address: editingSupplier.address ?? '',
      });
    }
  }, [editingSupplier, reset]);

  if (isForbidden(suppliersQuery.error)) {
    return <PremiumFeatureGate description="La gestion des fournisseurs nécessite un abonnement premium actif." />;
  }

  const suppliers = suppliersQuery.data ?? [];
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const totalBalance = suppliers.reduce((sum, supplier) => sum + supplier.balance, 0);

  const onSubmit = (values: SupplierFormValues): void => {
    const payload = {
      name: values.name,
      phone: values.phone || undefined,
      email: values.email || undefined,
      address: values.address || undefined,
    };

    const onDone = (): void => {
      setEditingSupplier(null);
      reset(emptyValues);
    };

    if (editingSupplier) {
      updateMutation.mutate(
        { id: editingSupplier.id, payload },
        { onSuccess: () => { onDone(); toast.success('Fournisseur mis à jour'); } },
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => { onDone(); toast.success('Fournisseur ajouté'); },
      });
    }
  };

  const cancelEdit = (): void => {
    setEditingSupplier(null);
    reset(emptyValues);
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-white p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
            <Truck className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Fournisseurs</h1>
            <p className="text-slate-600">Vos partenaires de réapprovisionnement et leur solde.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Fournisseurs" value={suppliers.length} icon={Building2} tone="primary" />
        <StatCard
          label="Solde total dû"
          value={`${totalBalance.toLocaleString('fr-FR')} FCFA`}
          icon={Wallet}
          tone={totalBalance > 0 ? 'warning' : 'success'}
        />
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>{editingSupplier ? 'Modifier le fournisseur' : 'Ajouter un fournisseur'}</CardTitle>
          <CardDescription>Coordonnées utilisées lors des réapprovisionnements.</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="name">Nom</Label>
            <Input
              id="name"
              {...register('name', {
                required: 'Le nom est requis',
                minLength: { value: 2, message: 'Trop court' },
              })}
            />
            <FormError message={errors.name?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="phone">Téléphone (optionnel)</Label>
              <Input id="phone" {...register('phone')} />
            </div>
            <div>
              <Label htmlFor="email">Email (optionnel)</Label>
              <Input id="email" type="email" {...register('email')} />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Adresse (optionnel)</Label>
            <Input id="address" {...register('address')} />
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
              {editingSupplier ? 'Enregistrer' : 'Ajouter'}
            </Button>
            {editingSupplier && (
              <Button type="button" variant="outline" onClick={cancelEdit}>
                Annuler
              </Button>
            )}
          </div>
        </form>
      </Card>

      <section className="space-y-2">
        {suppliersQuery.isLoading ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : suppliers.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-600">
              <Truck className="h-5 w-5" />
            </span>
            <p className="text-sm text-slate-500">Aucun fournisseur pour le moment.</p>
          </Card>
        ) : (
          suppliers.map((supplier) => (
            <Card key={supplier.id} className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
                  {initials(supplier.name)}
                </span>
                <div>
                  <p className="font-medium text-slate-900">{supplier.name}</p>
                  <p className="flex flex-wrap items-center gap-x-3 text-sm text-slate-500">
                    {supplier.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" /> {supplier.phone}
                      </span>
                    )}
                    {supplier.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" /> {supplier.email}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant={supplier.balance > 0 ? 'warning' : 'neutral'}>
                  {supplier.balance.toLocaleString('fr-FR')} FCFA dus
                </Badge>
                <Button size="sm" variant="outline" onClick={() => setEditingSupplier(supplier)}>
                  Modifier
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  disabled={removeMutation.isPending}
                  onClick={() => setSupplierToDelete(supplier)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </section>

      <ConfirmDialog
        open={supplierToDelete !== null}
        onOpenChange={(open) => !open && setSupplierToDelete(null)}
        variant="danger"
        title="Supprimer ce fournisseur ?"
        description={`« ${supplierToDelete?.name ?? ''} » sera retiré de votre liste de fournisseurs. Cette action est irréversible.`}
        confirmLabel="Supprimer"
        isConfirming={removeMutation.isPending}
        onConfirm={() => {
          if (!supplierToDelete) return;
          removeMutation.mutate(supplierToDelete.id, {
            onSuccess: () => {
              setSupplierToDelete(null);
              toast.success('Fournisseur supprimé');
            },
            onError: (error) => toast.error(getApiErrorMessage(error, 'Suppression impossible')),
          });
        }}
      />
    </div>
  );
}
