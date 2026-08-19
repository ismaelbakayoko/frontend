import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TemporaryPasswordBannerProps {
  memberName: string;
  password: string;
  onRegenerate: () => void;
  isRegenerating: boolean;
}

// Réutilisé par CompanyMembersPage et VendorStaffPage : ni l'un ni l'autre n'ont de flux
// d'invitation par email (pas de service mail dans le projet), donc le mot de passe temporaire
// affiché ici est le seul moyen de donner accès au compte créé — d'où le bouton "copier" et la
// possibilité de le régénérer s'il a été perdu avant transmission.
export function TemporaryPasswordBanner({
  memberName,
  password,
  onRegenerate,
  isRegenerating,
}: TemporaryPasswordBannerProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  const onCopy = async (): Promise<void> => {
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg border border-warning-200 bg-warning-50 p-4 text-sm text-warning-800">
      <p className="font-semibold">Compte créé pour {memberName}.</p>
      <div className="mt-2 flex items-center gap-2">
        <code className="rounded bg-white px-1.5 py-0.5 font-mono">{password}</code>
        <Button type="button" size="sm" variant="outline" onClick={onCopy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copié' : 'Copier'}
        </Button>
      </div>
      <p className="mt-2 text-xs">
        Transmettez-le directement au membre — il ne sera plus affiché après avoir quitté cette
        page. Si vous le perdez avant de l'avoir transmis,{' '}
        <button
          type="button"
          className="font-medium underline disabled:opacity-50"
          disabled={isRegenerating}
          onClick={onRegenerate}
        >
          {isRegenerating ? 'régénération...' : 'régénérez-en un nouveau'}
        </button>
        .
      </p>
    </div>
  );
}
