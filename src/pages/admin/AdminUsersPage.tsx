import { FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Building2, Search, ShoppingBag, Store, Users as UsersIcon } from 'lucide-react';
import { useUpdateUserStatus, useUser, useUsers } from '@/hooks/useUsers';
import { ROLE_LABELS } from '@/config/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { getApiErrorMessage } from '@/lib/errors';
import type { AdminUserSummary, UserRole } from '@/types/api';

export function AdminUsersPage(): JSX.Element {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading } = useUsers({
    page,
    search: search || undefined,
    role: role || undefined,
  });

  const onSearchSubmit = (event: FormEvent): void => {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-white p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
            <UsersIcon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Utilisateurs</h1>
            <p className="text-slate-600">Recherchez un compte, consultez son activité, suspendez-le si nécessaire.</p>
          </div>
        </div>
      </div>

      <Card>
        <form onSubmit={onSearchSubmit} className="flex flex-wrap items-end gap-3">
          <div className="flex-1">
            <label htmlFor="search" className="mb-1 block text-sm font-medium text-slate-700">
              Nom, email ou téléphone
            </label>
            <div className="flex gap-2">
              <Input
                id="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Rechercher..."
              />
              <Button type="submit" variant="outline">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div>
            <label htmlFor="role" className="mb-1 block text-sm font-medium text-slate-700">
              Rôle
            </label>
            <Select
              id="role"
              value={role}
              onChange={(event) => {
                setRole(event.target.value as UserRole | '');
                setPage(1);
              }}
              className="w-auto"
            >
              <option value="">Tous</option>
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </form>
      </Card>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !data || data.items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucun utilisateur trouvé.</Card>
      ) : (
        <>
          <div className="space-y-2">
            {data.items.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                isExpanded={expandedId === user.id}
                onToggle={() => setExpandedId((current) => (current === user.id ? null : user.id))}
              />
            ))}
          </div>

          {data.meta && data.meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                Précédent
              </Button>
              <span className="text-sm text-slate-500">
                Page {data.meta.page} / {data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((value) => value + 1)}
              >
                Suivant
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function UserRow({
  user,
  isExpanded,
  onToggle,
}: {
  user: AdminUserSummary;
  isExpanded: boolean;
  onToggle: () => void;
}): JSX.Element {
  const updateStatusMutation = useUpdateUserStatus();
  const detailQuery = useUser(isExpanded ? user.id : undefined);
  const [confirmingSuspend, setConfirmingSuspend] = useState(false);

  const setStatus = (isActive: boolean): void => {
    updateStatusMutation.mutate(
      { id: user.id, isActive },
      {
        onSuccess: () => {
          setConfirmingSuspend(false);
          toast.success(isActive ? 'Compte réactivé' : 'Compte suspendu');
        },
        onError: (error) => toast.error(getApiErrorMessage(error, 'Action impossible')),
      },
    );
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onToggle} className="flex-1 text-left">
          <p className="font-medium text-slate-900">{user.fullName}</p>
          <p className="text-sm text-slate-500">
            {user.email ?? user.phone} — Inscrit le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
          </p>
        </button>

        <div className="flex items-center gap-2">
          {user.roles.map((role) => (
            <Badge key={role} variant="neutral">
              {ROLE_LABELS[role]}
            </Badge>
          ))}
          {!user.isVerified && <Badge variant="warning">Non vérifié</Badge>}
          <Badge variant={user.isActive ? 'success' : 'danger'}>
            {user.isActive ? 'Actif' : 'Suspendu'}
          </Badge>
          <Button
            size="sm"
            variant={user.isActive ? 'danger' : 'success'}
            disabled={updateStatusMutation.isPending}
            onClick={() => (user.isActive ? setConfirmingSuspend(true) : setStatus(true))}
          >
            {user.isActive ? 'Suspendre' : 'Réactiver'}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmingSuspend}
        onOpenChange={setConfirmingSuspend}
        variant="danger"
        title="Suspendre ce compte ?"
        description={`« ${user.fullName} » ne pourra plus se connecter tant que le compte n'est pas réactivé.`}
        confirmLabel="Suspendre"
        isConfirming={updateStatusMutation.isPending}
        onConfirm={() => setStatus(false)}
      />

      {isExpanded && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          {detailQuery.isLoading ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Spinner /> Chargement du détail...
            </div>
          ) : (
            detailQuery.data && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-2 text-sm">
                  <ShoppingBag className="h-4 w-4 text-slate-400" />
                  <span>{detailQuery.data.orderCount} commande(s)</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Store className="h-4 w-4 text-slate-400" />
                  <span>{detailQuery.data.vendorProfile?.shopName ?? 'Aucune boutique'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  <span>{detailQuery.data.companyProfile?.companyName ?? 'Aucune entreprise'}</span>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </Card>
  );
}
