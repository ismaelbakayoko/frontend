import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useCart, useRemoveCartItem, useUpdateCartItem } from '@/hooks/useCart';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { getApiErrorMessage } from '@/lib/errors';
import type { CartItemDetail } from '@/types/api';

function groupByVendor(items: CartItemDetail[]): Map<string, CartItemDetail[]> {
  const groups = new Map<string, CartItemDetail[]>();
  for (const item of items) {
    const key = item.product.vendor.shopName;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

export function CartPage(): JSX.Element {
  const navigate = useNavigate();
  const { data: items, isLoading } = useCart();
  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-slate-500">
        <Spinner /> Chargement...
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <p className="font-semibold text-slate-900">Votre panier est vide</p>
        <Button asChild className="mt-4">
          <Link to="/catalog">Parcourir le catalogue</Link>
        </Button>
      </Card>
    );
  }

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const groups = groupByVendor(items);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Mon panier</h1>

      <div className="space-y-6">
        {[...groups.entries()].map(([shopName, groupItems]) => (
          <div key={shopName} className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-500">{shopName}</h2>
            {groupItems.map((item) => (
              <Card key={item.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{item.product.name}</p>
                  <p className="text-sm text-slate-500">{item.product.price.toLocaleString('fr-FR')} FCFA</p>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    min={1}
                    className="w-20"
                    defaultValue={item.quantity}
                    onBlur={(event) => {
                      const quantity = Math.max(1, Number(event.target.value));
                      if (quantity !== item.quantity) {
                        updateMutation.mutate(
                          { itemId: item.id, quantity },
                          {
                            onError: (error) =>
                              toast.error(getApiErrorMessage(error, 'Mise à jour impossible')),
                          },
                        );
                      }
                    }}
                  />
                  <p className="w-24 text-right font-medium text-slate-900">
                    {(item.product.price * item.quantity).toLocaleString('fr-FR')} FCFA
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={removeMutation.isPending && removeMutation.variables === item.id}
                    onClick={() =>
                      removeMutation.mutate(item.id, {
                        onError: (error) =>
                          toast.error(getApiErrorMessage(error, 'Suppression impossible')),
                      })
                    }
                  >
                    Retirer
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ))}
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="text-lg font-bold text-slate-900">Total : {total.toLocaleString('fr-FR')} FCFA</p>
        <Button onClick={() => navigate('/buyer/checkout')}>Passer commande</Button>
      </Card>
    </div>
  );
}
