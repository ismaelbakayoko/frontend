import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function NotFoundPage(): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-6xl font-bold text-primary-200">404</p>
      <h1 className="text-2xl font-bold text-slate-900">Page introuvable</h1>
      <p className="max-w-sm text-slate-500">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Button asChild className="mt-2">
        <Link to="/">Retour à l'accueil</Link>
      </Button>
    </div>
  );
}
