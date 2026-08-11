import { ReactNode } from 'react';
import { Card } from '@/components/ui/card';

interface AuthCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

// Wrapper commun aux formulaires d'authentification (connexion, inscription, création de boutique) :
// carte centrée, en-tête cohérent, zone de pied optionnelle (lien vers l'action inverse).
export function AuthCard({ title, description, children, footer }: AuthCardProps): JSX.Element {
  return (
    <div className="mx-auto w-full max-w-md py-4 sm:py-8">
      <Card className="p-6 sm:p-8">
        <div className="mb-6 space-y-1 text-center">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          {description && <p className="text-sm text-slate-500">{description}</p>}
        </div>
        {children}
      </Card>
      {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
    </div>
  );
}
