import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/store/auth.store';
import { useCurrentUser } from '@/hooks/useAuth';
import { useCreateDeliveryZone, useDeliveryZones, useRemoveDeliveryZone, useUpdateVendorProfile } from '@/hooks/useVendor';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import type { PosPaymentMethod } from '@/types/api';

const DAYS: { key: string; label: string }[] = [
  { key: 'lundi', label: 'Lundi' },
  { key: 'mardi', label: 'Mardi' },
  { key: 'mercredi', label: 'Mercredi' },
  { key: 'jeudi', label: 'Jeudi' },
  { key: 'vendredi', label: 'Vendredi' },
  { key: 'samedi', label: 'Samedi' },
  { key: 'dimanche', label: 'Dimanche' },
];

const PAYMENT_METHODS: { value: PosPaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Espèces' },
  { value: 'orange_money', label: 'Orange Money' },
  { value: 'wave', label: 'Wave' },
  { value: 'mtn', label: 'MTN Money' },
  { value: 'other', label: 'Autre' },
];

interface SettingsFormValues {
  shopLogoUrl: string;
  shopBannerUrl: string;
  openingHours: Record<string, { open: string; close: string; closed: boolean }>;
  acceptedPaymentMethods: PosPaymentMethod[];
}

export function VendorSettingsPage(): JSX.Element {
  const user = useAuthStore((state) => state.user);
  const { data: profile, isLoading: isLoadingProfile } = useCurrentUser();
  const vendorProfile = profile?.vendorProfile;
  const vendorId = vendorProfile?.id;

  const updateProfileMutation = useUpdateVendorProfile(vendorId);
  const { data: zones, isLoading: isLoadingZones } = useDeliveryZones(vendorId);
  const createZoneMutation = useCreateDeliveryZone(vendorId);
  const removeZoneMutation = useRemoveDeliveryZone(vendorId);

  const { register, handleSubmit, reset } = useForm<SettingsFormValues>({
    defaultValues: { openingHours: {}, acceptedPaymentMethods: [] },
  });

  useEffect(() => {
    if (vendorProfile) {
      reset({
        shopLogoUrl: vendorProfile.shopLogoUrl ?? '',
        shopBannerUrl: vendorProfile.shopBannerUrl ?? '',
        openingHours: Object.fromEntries(
          DAYS.map(({ key }) => [
            key,
            {
              open: vendorProfile.openingHours?.[key]?.open ?? '',
              close: vendorProfile.openingHours?.[key]?.close ?? '',
              closed: vendorProfile.openingHours?.[key]?.closed ?? false,
            },
          ]),
        ),
        acceptedPaymentMethods: vendorProfile.acceptedPaymentMethods ?? [],
      });
    }
  }, [vendorProfile, reset]);

  const [zoneName, setZoneName] = useState('');
  const [zoneFee, setZoneFee] = useState('');

  if (isLoadingProfile) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (user?.role !== 'vendor' || !vendorProfile || !vendorId) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Accès réservé au propriétaire</CardTitle>
        <CardDescription className="mt-1">
          Seul le propriétaire de la boutique peut modifier ces paramètres.
        </CardDescription>
      </Card>
    );
  }

  const onSubmit = (values: SettingsFormValues): void => {
    updateProfileMutation.mutate({
      shopLogoUrl: values.shopLogoUrl || undefined,
      shopBannerUrl: values.shopBannerUrl || undefined,
      openingHours: values.openingHours,
      acceptedPaymentMethods: values.acceptedPaymentMethods,
    });
  };

  const onAddZone = (): void => {
    if (!zoneName.trim() || !zoneFee) return;
    createZoneMutation.mutate(
      { name: zoneName.trim(), fee: Number(zoneFee) },
      { onSuccess: () => { setZoneName(''); setZoneFee(''); } },
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Paramètres de la boutique</h1>
        <p className="text-slate-600">Logo, horaires, moyens de paiement et zones de livraison.</p>
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>Apparence et infos pratiques</CardTitle>
          <CardDescription>
            Les images sont hébergées sur Supabase Storage : collez ici l'URL obtenue après l'upload.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="shopLogoUrl">URL du logo</Label>
              <Input id="shopLogoUrl" placeholder="https://..." {...register('shopLogoUrl')} />
            </div>
            <div>
              <Label htmlFor="shopBannerUrl">URL de la bannière</Label>
              <Input id="shopBannerUrl" placeholder="https://..." {...register('shopBannerUrl')} />
            </div>
          </div>

          <div>
            <Label>Horaires d'ouverture</Label>
            <div className="mt-2 space-y-2">
              {DAYS.map(({ key, label }) => (
                <div key={key} className="flex flex-wrap items-center gap-3">
                  <span className="w-24 text-sm text-slate-600">{label}</span>
                  <Input
                    type="time"
                    className="w-32"
                    {...register(`openingHours.${key}.open` as const)}
                  />
                  <span className="text-slate-400">à</span>
                  <Input
                    type="time"
                    className="w-32"
                    {...register(`openingHours.${key}.close` as const)}
                  />
                  <label className="flex items-center gap-1.5 text-sm text-slate-600">
                    <input type="checkbox" {...register(`openingHours.${key}.closed` as const)} />
                    Fermé
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label>Moyens de paiement acceptés</Label>
            <div className="mt-2 flex flex-wrap gap-4">
              {PAYMENT_METHODS.map(({ value, label }) => (
                <label key={value} className="flex items-center gap-1.5 text-sm text-slate-700">
                  <input type="checkbox" value={value} {...register('acceptedPaymentMethods')} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {updateProfileMutation.isError && (
            <FormError
              message={getApiErrorMessage(updateProfileMutation.error, 'Mise à jour impossible')}
            />
          )}

          <Button type="submit" disabled={updateProfileMutation.isPending}>
            {updateProfileMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
            {updateProfileMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </form>
      </Card>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>Zones de livraison</CardTitle>
          <CardDescription>Définissez vos zones couvertes et leur frais de livraison.</CardDescription>
        </CardHeader>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <Label htmlFor="zoneName">Zone</Label>
            <Input
              id="zoneName"
              placeholder="Cocody"
              value={zoneName}
              onChange={(event) => setZoneName(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="zoneFee">Frais (FCFA)</Label>
            <Input
              id="zoneFee"
              type="number"
              value={zoneFee}
              onChange={(event) => setZoneFee(event.target.value)}
            />
          </div>
          <Button type="button" onClick={onAddZone} disabled={createZoneMutation.isPending}>
            {createZoneMutation.isPending ? 'Ajout...' : 'Ajouter'}
          </Button>
        </div>

        {isLoadingZones ? (
          <div className="mt-4 flex items-center gap-2 text-slate-500">
            <Spinner /> Chargement...
          </div>
        ) : !zones || zones.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Aucune zone de livraison configurée.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
              >
                <span className="text-sm text-slate-700">
                  {zone.name} — {zone.fee.toLocaleString('fr-FR')} FCFA
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={removeZoneMutation.isPending}
                  onClick={() => removeZoneMutation.mutate(zone.id)}
                >
                  Supprimer
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
