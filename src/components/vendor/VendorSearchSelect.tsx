import { useEffect, useState } from 'react';
import { useSearchVendors } from '@/hooks/useCatalog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import type { VendorSearchResult } from '@/services/catalog.service';

interface VendorSearchSelectProps {
  onSelect: (vendor: VendorSearchResult) => void;
  placeholder?: string;
}

// Remplace une saisie manuelle d'UUID de boutique (recherche par identifiant technique, quasi
// inutilisable en pratique) par une recherche par nom — voir AdminDashboardPage et BuyerQuotesPage.
export function VendorSearchSelect({ onSelect, placeholder }: VendorSearchSelectProps): JSX.Element {
  const [input, setInput] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(input.trim()), 300);
    return () => clearTimeout(timeout);
  }, [input]);

  const { data, isFetching } = useSearchVendors(debounced);
  const showResults = debounced.length > 1;

  return (
    <div className="relative">
      <Input
        placeholder={placeholder ?? 'Nom de la boutique...'}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />
      {isFetching && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <Spinner className="h-4 w-4" />
        </div>
      )}
      {showResults && data && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
          {data.items.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">Aucune boutique trouvée.</p>
          ) : (
            data.items.map((vendor) => (
              <button
                key={vendor.id}
                type="button"
                onClick={() => {
                  onSelect(vendor);
                  setInput('');
                  setDebounced('');
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50"
              >
                <span className="text-slate-900">{vendor.shopName}</span>
                <span className="text-xs text-slate-400">{vendor.city}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
