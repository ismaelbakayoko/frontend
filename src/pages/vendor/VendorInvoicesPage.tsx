import { Link } from 'react-router-dom';
import { useInvoices } from '@/hooks/useInvoices';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function VendorInvoicesPage(): JSX.Element {
  const { data: invoices, isLoading } = useInvoices();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Factures</h1>
        <p className="text-slate-600">Historique des factures émises.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement...
        </div>
      ) : !invoices || invoices.length === 0 ? (
        <Card className="text-center text-sm text-slate-500">Aucune facture émise pour l'instant.</Card>
      ) : (
        <div className="space-y-2">
          {invoices.map((invoice) => (
            <Card key={invoice.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-medium text-slate-900">{invoice.number}</p>
                <p className="text-sm text-slate-500">
                  {new Date(invoice.issuedAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="neutral">
                  {invoice.sourceType === 'pos_sale' ? 'Vente boutique' : 'Commande en ligne'}
                </Badge>
                <Button asChild size="sm" variant="outline">
                  <Link to={`/vendor/invoices/${invoice.id}`}>Voir</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
