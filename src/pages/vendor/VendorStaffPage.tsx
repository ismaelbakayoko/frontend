import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth.store';
import { useCurrentUser } from '@/hooks/useAuth';
import {
  useCreateVendorStaff,
  useResetVendorStaffPassword,
  useUpdateVendorStaff,
  useVendorStaff,
} from '@/hooks/useStaff';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { TemporaryPasswordBanner } from '@/components/staff/TemporaryPasswordBanner';
import { getApiErrorMessage } from '@/lib/errors';
import { hasRole } from '@/lib/roles';
import type { CreatedStaffResult } from '@/services/staff.service';
import type { VendorStaff, VendorStaffRole } from '@/types/api';

const ROLE_LABELS: Record<VendorStaffRole, string> = {
  manager: 'Gérant',
  cashier: 'Caissier',
  stock_keeper: 'Gestionnaire de stock',
};

interface StaffFormValues {
  fullName: string;
  email: string;
  phone: string;
  role: VendorStaffRole;
}

export function VendorStaffPage(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const { data: profile, isLoading: isLoadingProfile } = useCurrentUser();
  const vendorId = profile?.vendorProfile?.id;

  const { data: staff, isLoading: isLoadingStaff } = useVendorStaff(vendorId);
  const createStaffMutation = useCreateVendorStaff(vendorId);
  const updateStaffMutation = useUpdateVendorStaff(vendorId);
  const resetPasswordMutation = useResetVendorStaffPassword(vendorId);
  const [lastCreated, setLastCreated] = useState<CreatedStaffResult | null>(null);
  const [memberToRevoke, setMemberToRevoke] = useState<VendorStaff | null>(null);
  const [regeneratedPasswords, setRegeneratedPasswords] = useState<Record<string, string>>({});

  const onRegeneratePassword = (staffId: string): void => {
    resetPasswordMutation.mutate(staffId, {
      onSuccess: ({ temporaryPassword }) =>
        setRegeneratedPasswords((current) => ({ ...current, [staffId]: temporaryPassword })),
      onError: (error) => toast.error(getApiErrorMessage(error, 'Régénération impossible')),
    });
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StaffFormValues>({ defaultValues: { role: 'cashier' } });

  if (isLoadingProfile) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (!hasRole(user, 'vendor')) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Accès réservé au propriétaire</CardTitle>
        <CardDescription className="mt-1">
          Seul le propriétaire de la boutique peut gérer les employés.
        </CardDescription>
      </Card>
    );
  }

  const onSubmit = (values: StaffFormValues): void => {
    setLastCreated(null);
    createStaffMutation.mutate(
      {
        fullName: values.fullName,
        email: values.email || undefined,
        phone: values.phone || undefined,
        role: values.role,
      },
      {
        onSuccess: (result) => {
          setLastCreated(result);
          reset({ fullName: '', email: '', phone: '', role: 'cashier' });
          toast.success('Employé créé');
        },
      },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Employés</h1>
        <p className="text-slate-600">Gérez les comptes d'accès de votre personnel.</p>
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>Ajouter un employé</CardTitle>
          <CardDescription>
            Un compte de connexion est créé immédiatement. Transmettez-lui le mot de passe
            temporaire affiché après la création — il ne sera plus visible ensuite.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="fullName">Nom complet</Label>
            <Input id="fullName" {...register('fullName', { required: 'Le nom est requis' })} />
            <FormError message={errors.fullName?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register('email')} />
            </div>
            <div>
              <Label htmlFor="phone">Téléphone</Label>
              <Input id="phone" {...register('phone')} />
            </div>
          </div>

          <div>
            <Label htmlFor="role">Rôle</Label>
            <Select id="role" {...register('role')}>
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          {createStaffMutation.isError && (
            <FormError
              message={getApiErrorMessage(createStaffMutation.error, "Création de l'employé impossible")}
            />
          )}

          <Button type="submit" disabled={createStaffMutation.isPending}>
            {createStaffMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
            {createStaffMutation.isPending ? 'Création...' : "Créer l'employé"}
          </Button>
        </form>

        {lastCreated && (
          <div className="mt-4">
            <TemporaryPasswordBanner
              memberName={lastCreated.staff.user?.fullName ?? "l'employé"}
              password={regeneratedPasswords[lastCreated.staff.id] ?? lastCreated.temporaryPassword}
              isRegenerating={
                resetPasswordMutation.isPending &&
                resetPasswordMutation.variables === lastCreated.staff.id
              }
              onRegenerate={() => onRegeneratePassword(lastCreated.staff.id)}
            />
          </div>
        )}
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Personnel de la boutique</h2>
        {isLoadingStaff ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : !staff || staff.length === 0 ? (
          <Card className="text-center text-sm text-slate-500">Aucun employé pour l'instant.</Card>
        ) : (
          <div className="space-y-3">
            {staff.map((member) => (
              <Card key={member.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">{member.user.fullName}</p>
                    <p className="text-sm text-slate-500">
                      {member.user.email ?? member.user.phone} — {ROLE_LABELS[member.role]}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant={member.isActive ? 'success' : 'neutral'}>
                      {member.isActive ? 'Actif' : 'Désactivé'}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={resetPasswordMutation.isPending}
                      onClick={() => onRegeneratePassword(member.id)}
                    >
                      Régénérer le mot de passe
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updateStaffMutation.isPending}
                      onClick={() =>
                        member.isActive
                          ? setMemberToRevoke(member)
                          : updateStaffMutation.mutate(
                              { staffId: member.id, isActive: true },
                              { onSuccess: () => toast.success('Accès réactivé') },
                            )
                      }
                    >
                      {member.isActive ? "Révoquer l'accès" : 'Réactiver'}
                    </Button>
                  </div>
                </div>

                {regeneratedPasswords[member.id] && (
                  <TemporaryPasswordBanner
                    memberName={member.user.fullName}
                    password={regeneratedPasswords[member.id]}
                    isRegenerating={
                      resetPasswordMutation.isPending && resetPasswordMutation.variables === member.id
                    }
                    onRegenerate={() => onRegeneratePassword(member.id)}
                  />
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={memberToRevoke !== null}
        onOpenChange={(open) => !open && setMemberToRevoke(null)}
        variant="danger"
        title="Révoquer l'accès de cet employé ?"
        description={`« ${memberToRevoke?.user.fullName ?? ''} » ne pourra plus se connecter tant que l'accès n'est pas réactivé.`}
        confirmLabel="Révoquer"
        isConfirming={updateStaffMutation.isPending}
        onConfirm={() => {
          if (!memberToRevoke) return;
          updateStaffMutation.mutate(
            { staffId: memberToRevoke.id, isActive: false },
            {
              onSuccess: () => {
                setMemberToRevoke(null);
                toast.success('Accès révoqué');
              },
              onError: (error) => toast.error(getApiErrorMessage(error, 'Action impossible')),
            },
          );
        }}
      />
    </div>
  );
}
