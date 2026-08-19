import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONE_STYLES = {
  neutral: 'bg-slate-100 text-slate-600',
  primary: 'bg-primary-50 text-primary-600',
  success: 'bg-success-50 text-success-600',
  warning: 'bg-warning-50 text-warning-600',
  danger: 'bg-danger-50 text-danger-600',
} as const;

export type StatCardTone = keyof typeof TONE_STYLES;

export interface StatCardTrend {
  // Variation signée en %, vs une période nommée. null = pas de période de comparaison
  // disponible (ex. période précédente sans activité) -> affiché comme "Nouveau".
  changePercent: number | null;
  // Certaines métriques ont une hausse indésirable (ex. taux d'annulation) : inverse le
  // code couleur sans changer le sens de la flèche.
  upIsGood?: boolean;
}

function TrendBadge({ changePercent, upIsGood = true }: StatCardTrend): JSX.Element {
  if (changePercent === null) {
    return <span className="text-xs font-medium text-slate-400">Nouveau</span>;
  }

  const isUp = changePercent >= 0;
  const isGood = isUp === upIsGood;
  const Icon = isUp ? TrendingUp : TrendingDown;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium',
        isGood ? 'text-success-600' : 'text-danger-600',
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {isUp ? '+' : ''}
      {changePercent}%
    </span>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  tone?: StatCardTone;
  hint?: string;
  trend?: StatCardTrend;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'neutral',
  hint,
  trend,
}: StatCardProps): JSX.Element {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        {Icon && (
          <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', TONE_STYLES[tone])}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <p className="text-xl font-semibold text-slate-900">{value}</p>
        {trend && <TrendBadge {...trend} />}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
