import { useState } from 'react';
import { useAccountingSummary } from '@/hooks/useAccounting';
import { useSalesReport } from '@/hooks/usePos';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { PremiumFeatureGate } from '@/components/vendor/PremiumFeatureGate';
import { isForbidden } from '@/lib/errors';
import { firstDayOfMonth, today } from '@/lib/dates';

function downloadCsv(rows: [string, string | number][], fileName: string): void {
  const csv = rows.map(([label, value]) => `"${label}";"${value}"`).join('\n');
  const byteOrderMark = String.fromCharCode(0xfeff);
  const blob = new Blob([byteOrderMark + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function VendorReportsPage(): JSX.Element {
  const [periodStart, setPeriodStart] = useState(firstDayOfMonth());
  const [periodEnd, setPeriodEnd] = useState(today());

  const summaryQuery = useAccountingSummary(periodStart, periodEnd);
  const salesReportQuery = useSalesReport(periodStart, periodEnd);

  if (isForbidden(summaryQuery.error) || isForbidden(salesReportQuery.error)) {
    return (
      <PremiumFeatureGate description="Les rapports financiers nécessitent un abonnement premium actif." />
    );
  }

  const summary = summaryQuery.data;
  const salesReport = salesReportQuery.data;
  const isLoading = summaryQuery.isLoading || salesReportQuery.isLoading;

  const handleExport = (): void => {
    if (!summary) return;
    downloadCsv(
      [
        ['Période', `${periodStart} au ${periodEnd}`],
        ['Chiffre d\'affaires', summary.revenue],
        ['Dépenses', summary.totalExpenses],
        ['Marge', summary.margin],
        ['Ventes en ligne', summary.onlineSalesCount],
        ['Ventes en caisse', salesReport?.salesCount ?? summary.posSalesCount],
      ],
      `rapport-${periodStart}-au-${periodEnd}.csv`,
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Rapports financiers</h1>
        <p className="text-slate-600">Chiffre d'affaires, dépenses et marge sur une période donnée.</p>
      </div>

      <Card>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <Label htmlFor="periodStart">Du</Label>
            <Input
              id="periodStart"
              type="date"
              value={periodStart}
              max={periodEnd}
              onChange={(event) => setPeriodStart(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="periodEnd">Au</Label>
            <Input
              id="periodEnd"
              type="date"
              value={periodEnd}
              min={periodStart}
              max={today()}
              onChange={(event) => setPeriodEnd(event.target.value)}
            />
          </div>
          <Button variant="outline" disabled={!summary} onClick={handleExport}>
            Exporter en CSV
          </Button>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-500">
          <Spinner /> Chargement du rapport...
        </div>
      ) : (
        summary && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Chiffre d'affaires" value={`${summary.revenue.toLocaleString('fr-FR')} FCFA`} />
            <StatCard label="Dépenses" value={`${summary.totalExpenses.toLocaleString('fr-FR')} FCFA`} />
            <StatCard label="Marge" value={`${summary.margin.toLocaleString('fr-FR')} FCFA`} />
            <StatCard label="Ventes en ligne" value={summary.onlineSalesCount} />
            <StatCard label="Ventes en caisse" value={salesReport?.salesCount ?? summary.posSalesCount} />
          </div>
        )
      )}
    </div>
  );
}
