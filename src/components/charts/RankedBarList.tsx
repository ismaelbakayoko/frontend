export interface RankedBarItem {
  id: string;
  label: string;
  value: number;
  meta?: string;
}

interface RankedBarListProps {
  items: RankedBarItem[];
  emptyMessage: string;
  valueFormatter?: (value: number) => string;
}

// Comparaison de magnitude sur un nombre réduit de catégories nominales (produits,
// boutiques...) : une seule teinte (voir skill dataviz, "nominal categorical -> même
// teinte, pas de légende"), valeur à l'extrémité de la barre, coin carré au repère (gauche),
// arrondi côté pointe (droite).
export function RankedBarList({ items, emptyMessage, valueFormatter }: RankedBarListProps): JSX.Element {
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-500">{emptyMessage}</p>;
  }

  const format = valueFormatter ?? ((value: number) => value.toLocaleString('fr-FR'));
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={item.id}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-medium text-slate-900">
              <span className="text-slate-400">{index + 1}.</span> {item.label}
            </span>
            <span className="shrink-0 tabular-nums text-slate-600">
              {format(item.value)}
              {item.meta && <span className="ml-1 text-xs text-slate-400">({item.meta})</span>}
            </span>
          </div>
          <div className="h-2.5 rounded-md bg-slate-100">
            <div
              className="h-full rounded-r-md bg-primary-600"
              style={{ width: `${Math.max((item.value / max) * 100, 3)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
