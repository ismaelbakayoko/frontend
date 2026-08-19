import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth.store';
import { useCurrentUser } from '@/hooks/useAuth';
import { useVendorPublicProfile } from '@/hooks/useCatalog';
import {
  useCreateDeliveryZone,
  useDeliveryZones,
  useRemoveDeliveryZone,
  useRequestPremiumUpgrade,
  useUpdateDeliveryZone,
  useUpdateVendorProfile,
  useUploadVendorDocuments,
} from '@/hooks/useVendor';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { FormError } from '@/components/ui/form-error';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import { hasRole } from '@/lib/roles';
import type { PosPaymentMethod, VerificationStatus } from '@/types/api';

const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  pending: 'En attente de validation',
  approved: 'Boutique validée',
  rejected: 'Boutique refusée',
};

const VERIFICATION_VARIANTS: Record<VerificationStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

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
  const uploadDocumentsMutation = useUploadVendorDocuments(vendorId);
  const { data: publicProfile } = useVendorPublicProfile(vendorId);
  const requestPremiumMutation = useRequestPremiumUpgrade(vendorId);
  const { data: zones, isLoading: isLoadingZones } = useDeliveryZones(vendorId);
  const createZoneMutation = useCreateDeliveryZone(vendorId);
  const removeZoneMutation = useRemoveDeliveryZone(vendorId);
  const updateZoneMutation = useUpdateDeliveryZone(vendorId);

  const [documentsUrl, setDocumentsUrl] = useState('');
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [editZoneName, setEditZoneName] = useState('');
  const [editZoneFee, setEditZoneFee] = useState('');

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

  if (!hasRole(user, 'vendor') || !vendorProfile || !vendorId) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Accès réservé au propriétaire</CardTitle>
        <CardDescription className="mt-1">
          Seul le propriétaire de la boutique peut modifier ces paramètres.
        </CardDescription>
      </Card>
    );
  }

  const currentPlan = publicProfile?.subscriptions?.[0]?.plan ?? 'free';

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

  const onSubmitDocuments = (): void => {
    if (!documentsUrl.trim()) return;
    uploadDocumentsMutation.mutate(documentsUrl.trim(), {
      onSuccess: () => setDocumentsUrl(''),
    });
  };

  const startEditZone = (zoneId: string, name: string, fee: number): void => {
    setEditingZoneId(zoneId);
    setEditZoneName(name);
    setEditZoneFee(String(fee));
  };

  const cancelEditZone = (): void => {
    setEditingZoneId(null);
  };

  const saveEditZone = (): void => {
    if (!editingZoneId || !editZoneName.trim() || !editZoneFee) return;
    updateZoneMutation.mutate(
      { zoneId: editingZoneId, payload: { name: editZoneName.trim(), fee: Number(editZoneFee) } },
      { onSuccess: () => setEditingZoneId(null) },
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Paramètres de la boutique</h1>
          <p className="text-slate-600">Logo, horaires, moyens de paiement et zones de livraison.</p>
        </div>
        <Badge variant={VERIFICATION_VARIANTS[vendorProfile.verificationStatus]}>
          {VERIFICATION_LABELS[vendorProfile.verificationStatus]}
        </Badge>
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>Vérification de la boutique</CardTitle>
          <CardDescription>
            Soumettez vos documents justificatifs (pièce d'identité, registre de commerce) pour
            validation par l'administration. Comme pour le logo, hébergez le fichier sur Supabase
            Storage puis collez son URL ici.
          </CardDescription>
        </CardHeader>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1">
            <Label htmlFor="documentsUrl">URL des documents</Label>
            <Input
              id="documentsUrl"
              placeholder="https://..."
              value={documentsUrl}
              onChange={(event) => setDocumentsUrl(event.target.value)}
            />
          </div>
          <Button
            type="button"
            onClick={onSubmitDocuments}
            disabled={uploadDocumentsMutation.isPending || !documentsUrl.trim()}
          >
            {uploadDocumentsMutation.isPending ? 'Envoi...' : 'Soumettre pour vérification'}
          </Button>
        </div>

        {uploadDocumentsMutation.isError && (
          <FormError
            message={getApiErrorMessage(uploadDocumentsMutation.error, 'Envoi impossible')}
          />
        )}
        {uploadDocumentsMutation.isSuccess && (
          <p className="mt-2 text-sm text-success-600">
            Documents soumis, votre boutique repasse en attente de validation.
          </p>
        )}
      </Card>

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

      <Card id="abonnement" className="scroll-mt-6 p-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle>Abonnement</CardTitle>
            <Badge variant={currentPlan === 'premium' ? 'success' : 'neutral'}>
              {currentPlan === 'premium' ? 'Premium' : 'Gratuit'}
            </Badge>
          </div>
          <CardDescription>
            Le plan premium débloque la caisse (POS), le suivi de stock avancé, les fournisseurs,
            les rapports financiers et les statistiques de vente.
          </CardDescription>
        </CardHeader>

        {currentPlan !== 'premium' && (
          <Button
            type="button"
            disabled={requestPremiumMutation.isPending}
            onClick={() =>
              requestPremiumMutation.mutate(undefined, {
                onSuccess: () => toast.success('Votre demande a été transmise à notre équipe'),
                onError: (error) =>
                  toast.error(getApiErrorMessage(error, 'Impossible d\'envoyer la demande')),
              })
            }
          >
            {requestPremiumMutation.isPending ? 'Envoi...' : 'Passer premium'}
          </Button>
        )}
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
            {zones.map((zone) =>
              editingZoneId === zone.id ? (
                <div
                  key={zone.id}
                  className="flex flex-wrap items-end gap-3 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2"
                >
                  <Input
                    className="w-40"
                    value={editZoneName}
                    onChange={(event) => setEditZoneName(event.target.value)}
                  />
                  <Input
                    className="w-32"
                    type="number"
                    value={editZoneFee}
                    onChange={(event) => setEditZoneFee(event.target.value)}
                  />
                  <Button size="sm" disabled={updateZoneMutation.isPending} onClick={saveEditZone}>
                    {updateZoneMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={cancelEditZone}>
                    Annuler
                  </Button>
                </div>
              ) : (
                <div
                  key={zone.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                >
                  <span className="text-sm text-slate-700">
                    {zone.name} — {zone.fee.toLocaleString('fr-FR')} FCFA
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEditZone(zone.id, zone.name, zone.fee)}
                    >
                      Modifier
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={removeZoneMutation.isPending}
                      onClick={() => removeZoneMutation.mutate(zone.id)}
                    >
                      Supprimer
                    </Button>
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
