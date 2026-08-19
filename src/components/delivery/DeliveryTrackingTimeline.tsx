import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  PackageX,
  Truck,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';
import { useAddDeliveryTrackingEntry, useDeliveryTracking } from '@/hooks/useDeliveryTracking';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { FormError } from '@/components/ui/form-error';
import { getApiErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import type { DeliveryTrackingStatus } from '@/types/api';

const STATUS_LABELS: Record<DeliveryTrackingStatus, string> = {
  preparing: 'Préparation',
  in_transit: 'En transit',
  delivered: 'Livré',
  failed: 'Échec de livraison',
};

const STATUS_ICONS: Record<DeliveryTrackingStatus, LucideIcon> = {
  preparing: Warehouse,
  in_transit: Truck,
  delivered: CheckCircle2,
  failed: PackageX,
};

const STATUS_TONE: Record<DeliveryTrackingStatus, string> = {
  preparing: 'bg-slate-100 text-slate-600',
  in_transit: 'bg-primary-50 text-primary-600',
  delivered: 'bg-success-50 text-success-600',
  failed: 'bg-danger-50 text-danger-600',
};

interface DeliveryTrackingTimelineProps {
  vendorOrderId: string;
  // Affiche le mini-formulaire d'ajout d'un point de suivi (réservé au vendeur propriétaire —
  // le backend revalide de toute façon la propriété, ceci ne fait que masquer le formulaire côté
  // acheteur, où il serait rejeté par l'API).
  canAddEntry?: boolean;
}

// N'interroge le suivi qu'une fois déplié (enabled: isOpen) : chaque commande de la liste aurait
// sinon sa propre requête au chargement de la page, alors que le suivi n'est consulté qu'à la demande.
export function DeliveryTrackingTimeline({
  vendorOrderId,
  canAddEntry = false,
}: DeliveryTrackingTimelineProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const trackingQuery = useDeliveryTracking(vendorOrderId, isOpen);

  return (
    <div className="border-t border-slate-100 pt-3">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        className="flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700"
      >
        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        Suivi de livraison
      </button>

      {isOpen && (
        <div className="mt-3 space-y-4">
          {trackingQuery.isLoading ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Spinner /> Chargement...
            </div>
          ) : !trackingQuery.data || trackingQuery.data.length === 0 ? (
            <p className="text-sm text-slate-500">Aucun point de suivi pour le moment.</p>
          ) : (
            <ol className="space-y-3">
              {trackingQuery.data.map((entry) => {
                const Icon = STATUS_ICONS[entry.status];
                return (
                  <li key={entry.id} className="flex items-start gap-3">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                        STATUS_TONE[entry.status],
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{STATUS_LABELS[entry.status]}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(entry.createdAt).toLocaleString('fr-FR')}
                        {entry.notes ? ` — ${entry.notes}` : ''}
                      </p>
                      {entry.locationLat != null && entry.locationLng != null && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3 w-3" />
                          {entry.locationLat.toFixed(4)}, {entry.locationLng.toFixed(4)}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {canAddEntry && <AddTrackingEntryForm vendorOrderId={vendorOrderId} />}
        </div>
      )}
    </div>
  );
}

interface TrackingFormValues {
  status: DeliveryTrackingStatus;
  notes: string;
}

function AddTrackingEntryForm({ vendorOrderId }: { vendorOrderId: string }): JSX.Element {
  const addMutation = useAddDeliveryTrackingEntry(vendorOrderId);
  const { register, handleSubmit, reset } = useForm<TrackingFormValues>({
    defaultValues: { status: 'in_transit', notes: '' },
  });

  const onSubmit = (values: TrackingFormValues): void => {
    addMutation.mutate(
      { status: values.status, notes: values.notes || undefined },
      { onSuccess: () => reset({ status: 'in_transit', notes: '' }) },
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-wrap items-end gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3"
      noValidate
    >
      <Select className="w-auto" {...register('status')}>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <Input className="flex-1" placeholder="Note (optionnel)" {...register('notes')} />
      <Button type="submit" size="sm" disabled={addMutation.isPending}>
        {addMutation.isPending && <Spinner className="h-4 w-4 text-current" />}
        Ajouter
      </Button>
      {addMutation.isError && (
        <FormError message={getApiErrorMessage(addMutation.error, 'Ajout impossible')} />
      )}
    </form>
  );
}
