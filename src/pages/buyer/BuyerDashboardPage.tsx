import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function BuyerDashboardPage(): JSX.Element {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bonjour {user?.fullName?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-slate-600">Voici votre espace acheteur.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to="/catalog">Parcourir le catalogue</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/buyer/cart">Mon panier</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/buyer/orders">Mes commandes</Link>
        </Button>
      </div>

      <Card className="flex flex-col items-start justify-between gap-4 border-primary-100 bg-primary-50 sm:flex-row sm:items-center">
        <div>
          <CardTitle>Vous gérez une quincaillerie ou un magasin de matériaux ?</CardTitle>
          <CardDescription className="mt-1">
            Créez votre boutique et commencez à vendre en ligne, sans commission au lancement.
          </CardDescription>
        </div>
        <Button asChild className="shrink-0">
          <Link to="/vendor/register">Créer ma boutique</Link>
        </Button>
      </Card>

      <Card className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <CardTitle>Vous achetez pour le compte d'une entreprise ?</CardTitle>
          <CardDescription className="mt-1">
            Créez un compte entreprise pour rattacher vos achats professionnels, inviter vos
            collaborateurs et consulter un historique de commandes consolidé.
          </CardDescription>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link to="/company">Espace entreprise</Link>
        </Button>
      </Card>
    </div>
  );
}
