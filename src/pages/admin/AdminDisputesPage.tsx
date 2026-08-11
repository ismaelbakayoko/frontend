import { useState } from 'react';
import { useDisputes, useResolveDispute } from '@/hooks/useAdmin';
import { Card, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import type { Dispute, DisputeReason, DisputeStatus } from '@/types/api';

const REASON_LABELS: Record<DisputeReason, string> = {
  not_delivered: 'Non livré',
  wrong_product: 'Mauvais produit',
  damaged: 'Produit endommagé',
  other: 'Autre',
};

const STATUS_LABELS: Record<DisputeStatus, string> = {
  open: 'Ouvert',
  in_review: 'En cours d\'examen',
  resolved: 'Résolu',
  closed: 'Clôturé',
};

const STATUS_VARIANTS: Record<DisputeStatus, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  open: 'danger',
  in_review: 'warning',
  resolved: 'success',
  closed: 'neutral',
};

export function AdminDisputesPage(): JSX.Element {
  const { data, isLoading } = useDisputes();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Litiges</h1>
        <p className="text-slate-600">Réclamations des acheteurs à traiter.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !data || data.items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucun litige.</Card>
      ) : (
        <div className="space-y-3">
          {data.items.map((dispute) => (
            <DisputeCard key={dispute.id} dispute={dispute} />
          ))}
        </div>
      )}
    </div>
  );
}

function DisputeCard({ dispute }: { dispute: Dispute }): JSX.Element {
  const resolveMutation = useResolveDispute();
  const [status, setStatus] = useState<'in_review' | 'resolved' | 'closed'>('in_review');
  const [resolution, setResolution] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const isClosed = dispute.status === 'resolved' || dispute.status === 'closed';

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">{REASON_LABELS[dispute.reason]}</p>
          <p className="text-sm text-slate-500">
            {dispute.buyer.fullName} — {new Date(dispute.createdAt).toLocaleDateString('fr-FR')}
          </p>
          {dispute.vendorOrder && (
            <p className="text-sm text-slate-500">
              Commande de {dispute.vendorOrder.subtotal.toLocaleString('fr-FR')} FCFA
            </p>
          )}
        </div>
        <Badge variant={STATUS_VARIANTS[dispute.status]}>{STATUS_LABELS[dispute.status]}</Badge>
      </div>

      {dispute.description && <CardDescription>{dispute.description}</CardDescription>}

      {dispute.resolution && (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          Résolution : {dispute.resolution}
          {dispute.refundAmount ? ` (remboursement : ${dispute.refundAmount.toLocaleString('fr-FR')} FCFA)` : ''}
        </p>
      )}

      {!isClosed && (
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
              <option value="in_review">En cours d'examen</option>
              <option value="resolved">Résolu</option>
              <option value="closed">Clôturé</option>
            </Select>
            <Input
              type="number"
              placeholder="Remboursement (optionnel)"
              value={refundAmount}
              onChange={(event) => setRefundAmount(event.target.value)}
            />
          </div>
          <Textarea
            rows={2}
            placeholder="Résolution / explication"
            value={resolution}
            onChange={(event) => setResolution(event.target.value)}
          />
          {resolveMutation.isError && (
            <p className="text-sm text-danger-600">
              {getApiErrorMessage(resolveMutation.error, 'Mise à jour impossible')}
            </p>
          )}
          <Button
            size="sm"
            disabled={resolveMutation.isPending || resolution.trim().length < 3}
            onClick={() =>
              resolveMutation.mutate({
                disputeId: dispute.id,
                payload: {
                  status,
                  resolution,
                  refundAmount: refundAmount ? Number(refundAmount) : undefined,
                },
              })
            }
          >
            {resolveMutation.isPending ? 'Enregistrement...' : 'Mettre à jour'}
          </Button>
        </div>
      )}
    </Card>
  );
}
