import { Link } from 'react-router-dom';
import { useCurrentUser } from '@/hooks/useAuth';
import { useCompanyDashboard } from '@/hooks/useCompany';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import type { VerificationStatus } from '@/types/api';

const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  pending: 'En attente de validation',
  approved: 'Entreprise validée',
  rejected: 'Entreprise refusée',
};

const VERIFICATION_VARIANTS: Record<VerificationStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

export function CompanyDashboardPage(): JSX.Element {
  const { data: profile, isLoading: isLoadingProfile, isError: isProfileError, refetch } = useCurrentUser();
  const companyProfile = profile?.companyProfile;
  // Un employé de l'entreprise (CompanyStaff) n'a pas nécessairement le même compte que le
  // propriétaire : seul ce dernier peut gérer les membres, comme pour VendorDashboardPage.
  const isOwner = companyProfile?.userId === profile?.id;
  const { data: stats, isLoading: isLoadingStats } = useCompanyDashboard(companyProfile?.id);

  if (isLoadingProfile) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (isProfileError) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Impossible de charger votre profil</CardTitle>
        <CardDescription className="mt-1">Vérifiez votre connexion et réessayez.</CardDescription>
        <Button className="mt-4" onClick={() => refetch()}>
          Réessayer
        </Button>
      </Card>
    );
  }

  if (!companyProfile) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <CardTitle>Vous n'avez pas encore de compte entreprise</CardTitle>
        <CardDescription className="mt-1">
          Créez votre compte entreprise pour rattacher vos achats professionnels et inviter vos
          collaborateurs.
        </CardDescription>
        <Button asChild className="mt-4">
          <Link to="/company/register">Créer mon compte entreprise</Link>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{companyProfile.companyName}</h1>
          <p className="text-sm text-slate-500">
            {companyProfile.address}, {companyProfile.city}
          </p>
        </div>
        <Badge variant={VERIFICATION_VARIANTS[companyProfile.verificationStatus]}>
          {VERIFICATION_LABELS[companyProfile.verificationStatus]}
        </Badge>
      </div>

      {companyProfile.verificationStatus === 'pending' && (
        <Card className="border-warning-200 bg-warning-50 text-sm text-warning-800">
          Votre compte entreprise est en cours de validation par un administrateur. En attendant, vos
          achats restent des achats individuels classiques.
        </Card>
      )}

      {isLoadingStats ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement du tableau de bord...
        </div>
      ) : (
        stats && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <StatCard label="Membres actifs" value={stats.memberCount} />
            <StatCard label="Commandes" value={stats.orderCount} />
            <StatCard label="Total dépensé" value={`${stats.totalSpent.toLocaleString('fr-FR')} FCFA`} />
          </div>
        )
      )}

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to="/company/orders">Historique des commandes</Link>
        </Button>
        {isOwner && (
          <Button asChild variant="outline">
            <Link to="/company/members">Membres de l'équipe</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
