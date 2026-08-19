import { Link } from 'react-router-dom';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface PremiumFeatureGateProps {
  description: string;
}

// Remplace les blocs "Fonctionnalité premium" auparavant dupliqués dans chaque page premium
// (POS, stock/réapprovisionnement, rapports, statistiques) : un seul message avec une issue
// concrète (demander la mise à niveau) plutôt qu'une impasse.
export function PremiumFeatureGate({ description }: PremiumFeatureGateProps): JSX.Element {
  return (
    <Card className="mx-auto max-w-md text-center">
      <CardTitle>Fonctionnalité premium</CardTitle>
      <CardDescription className="mt-1">{description}</CardDescription>
      <Button asChild className="mt-4">
        <Link to="/vendor/settings#abonnement">Passer premium</Link>
      </Button>
    </Card>
  );
}
