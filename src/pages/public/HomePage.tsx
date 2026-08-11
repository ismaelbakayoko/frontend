import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';

const AUDIENCES = [
  {
    title: 'Particuliers & bricoleurs',
    description: 'Comparez les prix entre boutiques et commandez vos matériaux livrés chez vous.',
    icon: HomeIcon,
  },
  {
    title: 'Artisans & chefs de chantier',
    description: 'Approvisionnez vos chantiers rapidement, avec suivi de commande en temps réel.',
    icon: HardHatIcon,
  },
  {
    title: 'Quincailleries & magasins',
    description: 'Vendez en ligne sans commission au lancement, avec gestion de stock centralisée.',
    icon: StoreIcon,
  },
] as const;

export function HomePage(): JSX.Element {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 py-8 sm:py-12 lg:grid-cols-2">
        <div className="space-y-6">
          <span className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
            Côte d'Ivoire · Abidjan
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Les matériaux et outils de construction, livrés depuis vos quincailleries de quartier.
          </h1>
          <p className="max-w-lg text-base text-slate-600">
            Comparez les prix, commandez auprès de plusieurs boutiques en une seule fois, et suivez votre
            livraison — ou récupérez en magasin.
          </p>
          <div className="flex flex-wrap gap-3">
            {user ? (
              <Button asChild size="lg">
                <Link to={`/${user.role}`}>Accéder à mon espace</Link>
              </Button>
            ) : (
              <Button asChild size="lg">
                <Link to="/register">Créer un compte gratuitement</Link>
              </Button>
            )}
            <Button asChild size="lg" variant="outline">
              <Link to={user ? '/vendor/register' : '/register'}>Je vends des matériaux</Link>
            </Button>
          </div>
        </div>

        <div className="relative hidden justify-self-center lg:block">
          <div className="h-64 w-64 rounded-full bg-primary-100" />
          <div className="absolute inset-0 flex items-center justify-center">
            <HardHatIcon className="h-28 w-28 text-primary-600" />
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {AUDIENCES.map(({ title, description, icon: Icon }) => (
          <Card key={title}>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
              <Icon className="h-5 w-5" />
            </div>
            <CardTitle>{title}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </Card>
        ))}
      </section>
    </div>
  );
}

function HomeIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 11l9-8 9 8M5 10v10h14V10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HardHatIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 18a8 8 0 0116 0M2 18h20M12 4v4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StoreIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 9l1-5h16l1 5M4 9v10h16V9M4 9h16M9 19v-6h6v6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
