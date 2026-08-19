import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import type { RevenueTrendPoint } from '@/types/api';

function formatShortDate(value: string): string {
  const date = new Date(value);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

function formatCompactAmount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return `${value}`;
}

interface TooltipPayloadEntry {
  payload: RevenueTrendPoint;
}

function TrendTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}): JSX.Element | null {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-card">
      <p className="font-medium text-slate-900">{formatShortDate(point.date)}</p>
      <p className="text-slate-600">{point.revenue.toLocaleString('fr-FR')} FCFA</p>
      <p className="text-xs text-slate-400">
        {point.orderCount} commande{point.orderCount > 1 ? 's' : ''}
      </p>
    </div>
  );
}

interface RevenueTrendChartProps {
  title: string;
  data: RevenueTrendPoint[];
}

// Série unique (CA/jour) : pas de légende nécessaire, le titre nomme la série (voir skill dataviz,
// règle "≥ 2 séries → légende, une seule → non"). Grille et axes restent volontairement discrets
// pour laisser la courbe porter l'information.
export function RevenueTrendChart({ title, data }: RevenueTrendChartProps): JSX.Element {
  const hasRevenue = data.some((point) => point.revenue > 0);

  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      {!hasRevenue ? (
        <CardDescription className="mt-1">
          Aucune vente livrée sur cette période.
        </CardDescription>
      ) : (
        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="revenueTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ea580c" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#ea580c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={formatShortDate}
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                tickFormatter={formatCompactAmount}
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip content={<TrendTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#ea580c"
                strokeWidth={2}
                fill="url(#revenueTrendFill)"
                activeDot={{ r: 4, fill: '#ea580c' }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
