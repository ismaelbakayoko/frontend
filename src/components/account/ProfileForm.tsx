import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useCurrentUser, useUpdateProfile } from '@/hooks/useAuth';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';

interface ProfileFormValues {
  fullName: string;
  phone: string;
  avatarUrl: string;
}

// Formulaire d'édition du profil, partagé par ProfilePage (espaces vendor/company/admin, avec
// sidebar) et BuyerDashboardPage (espace acheteur, consolidé sur une seule page sans sidebar).
export function ProfileForm(): JSX.Element {
  const { data: profile, isLoading } = useCurrentUser();
  const updateProfileMutation = useUpdateProfile();

  const { register, handleSubmit, reset } = useForm<ProfileFormValues>({
    defaultValues: { fullName: '', phone: '', avatarUrl: '' },
  });

  useEffect(() => {
    if (profile) {
      reset({
        fullName: profile.fullName,
        phone: profile.phone ?? '',
        avatarUrl: profile.avatarUrl ?? '',
      });
    }
  }, [profile, reset]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  const onSubmit = (values: ProfileFormValues): void => {
    updateProfileMutation.mutate({
      fullName: values.fullName || undefined,
      phone: values.phone || undefined,
      avatarUrl: values.avatarUrl || undefined,
    });
  };

  return (
    <Card className="p-6">
      <CardHeader>
        <CardTitle>Mes informations</CardTitle>
        <CardDescription>{profile?.email ?? profile?.phone}</CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="fullName">Nom complet</Label>
          <Input id="fullName" {...register('fullName')} />
        </div>
        <div>
          <Label htmlFor="phone">Téléphone</Label>
          <Input id="phone" {...register('phone')} />
        </div>
        <div>
          <Label htmlFor="avatarUrl">URL de l'avatar</Label>
          <Input id="avatarUrl" placeholder="https://..." {...register('avatarUrl')} />
        </div>

        {updateProfileMutation.isError && (
          <FormError message={getApiErrorMessage(updateProfileMutation.error, 'Mise à jour impossible')} />
        )}
        {updateProfileMutation.isSuccess && (
          <p className="text-sm text-success-600">Profil mis à jour.</p>
        )}

        <Button type="submit" disabled={updateProfileMutation.isPending}>
          {updateProfileMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
          {updateProfileMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </form>
    </Card>
  );
}
