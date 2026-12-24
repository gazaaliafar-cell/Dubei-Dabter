import React, {useMemo, useState} from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  Lock,
  Printer,
} from 'lucide-react';
import {Dictionary} from '../i18n';
import {
  buildCsvReport,
  downloadFile,
  formatAmount,
  formatDate,
  formatMonthKey,
  formatMonthLabel,
  formatShortMonthLabel,
  getLastSixMonthKeys,
} from '../lib/format';
import {Customer, MonthlyClosing, ShopProfile, Transaction} from '../types';
import {ConfirmDialog} from './ConfirmDialog';

interface ReportsViewProps {
  shop: ShopProfile;
  customers: Customer[];
  transactions: Transaction[];
  closings: MonthlyClosing[];
  t: Dictionary;
  onCloseMonth: (snapshot: Omit<MonthlyClosing, 'id' | 'closedAt'>) => void;
  onOpenCustomer: (customerId: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  shop,
  customers,
  transactions,
  closings,
  t,
  onCloseMonth,
  onOpenCustomer,
}) => {
  const [selectedMonth, setSelectedMonth] = useState(() =>
    formatMonthKey(new Date()),
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const monthStats = useMemo(() => {
    let totalCredit = 0;
    let totalPayments = 0;
    let transactionCount = 0;
    const customerIds = new Set<string>();

    for (const tx of transactions) {
      if (formatMonthKey(new Date(tx.createdAt)) !== selectedMonth) continue;
      transactionCount++;
      customerIds.add(tx.customerId);
      if (tx.type === 'credit') {
        totalCredit += tx.amount;
      } else {
        totalPayments += tx.amount;
      }
    }

    const outstandingAtClose = customers.reduce(
      (sum, c) => sum + c.remainingBalance,
      0,
    );

    const collectionRate =
      totalCredit > 0 ? Math.min(100, Math.round((totalPayments / totalCredit) * 100)) : totalPayments > 0 ? 100 : 0;

    return {
      totalCredit,
      totalPayments,
      netChange: totalCredit - totalPayments,
      outstandingAtClose,
      transactionCount,
      customerCount: customerIds.size,
      collectionRate,
    };
  }, [customers, transactions, selectedMonth]);

  const isAlreadyClosed = useMemo(
    () => closings.some((cl) => cl.monthKey === selectedMonth),
    [closings, selectedMonth],
  );

  const sixMonthSeries = useMemo(() => {
    const keys = getLastSixMonthKeys(selectedMonth);
    const byKey = new Map<string, {credit: number; payment: number}>();
    for (const k of keys) {
      byKey.set(k, {credit: 0, payment: 0});
    }
    for (const tx of transactions) {
      const k = formatMonthKey(new Date(tx.createdAt));
      const entry = byKey.get(k);
      if (!entry) continue;
      if (tx.type === 'credit') {
        entry.credit += tx.amount;
      } else {
        entry.payment += tx.amount;
      }
    }
    return keys.map((key) => ({
      key,
      label: formatShortMonthLabel(key),
      credit: byKey.get(key)?.credit ?? 0,
      payment: byKey.get(key)?.payment ?? 0,
    }));
  }, [transactions, selectedMonth]);

  const maxChartValue = useMemo(() => {
    let max = 100;
    for (const item of sixMonthSeries) {
      max = Math.max(max, item.credit, item.payment);
    }
    return max;
  }, [sixMonthSeries]);

  const customersWithBalances = useMemo(
    () =>
      [...customers].sort((a, b) => b.remainingBalance - a.remainingBalance),
    [customers],
  );

  const sortedClosings = useMemo(
    () => [...closings].sort((a, b) => b.monthKey.localeCompare(a.monthKey)),
    [closings],
  );

  const handleExportCsv = () => {
    const csv = buildCsvReport(customers, transactions, selectedMonth);
    downloadFile(csv, `dubie-debter-${selectedMonth}.csv`, 'text/csv;charset=utf-8');
  };

  const handleConfirmCloseMonth = () => {
    onCloseMonth({
      monthKey: selectedMonth,
      totalCredit: monthStats.totalCredit,
      totalPayments: monthStats.totalPayments,
      netChange: monthStats.netChange,
      outstandingAtClose: monthStats.outstandingAtClose,
      transactionCount: monthStats.transactionCount,
      customerCount: monthStats.customerCount,
    });
    setConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.monthlySummary}</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {shop.shopName} · {formatMonthLabel(selectedMonth)}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label={t.selectMonth}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" />
            <span>{t.printPdf}</span>
          </button>
          <button
            type="button"
            disabled={isAlreadyClosed}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:bg-emerald-600 disabled:opacity-90 whitespace-nowrap shrink-0"
          >
            {isAlreadyClosed ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            <span>{isAlreadyClosed ? t.monthAlreadyClosed : t.closeMonth}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.totalCredit}</p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-red-600">
            {formatAmount(monthStats.totalCredit)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">{t.currencyShort}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.totalPaid}</p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-emerald-600">
            {formatAmount(monthStats.totalPayments)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">{t.currencyShort}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t.collectedRate}</p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900">
            {monthStats.collectionRate}%
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {monthStats.transactionCount} {t.transactions}
          </p>
        </div>
        <div className="rounded-2xl bg-[#0F172A] p-4 text-white">
          <p className="text-xs text-slate-300">{t.remainingBalance}</p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-white">
            {formatAmount(monthStats.outstandingAtClose)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">{t.currencyShort}</p>
        </div>
      </div>

      {/* 6-Month SVG Comparison Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.creditVsPayments}
          </h3>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-red-500" />
              {t.credit}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
              {t.payment}
            </span>
          </div>
        </div>

        <div className="mt-5 grid h-44 grid-cols-6 items-end gap-2 sm:gap-4">
          {sixMonthSeries.map((item) => {
            const creditPct = Math.round((item.credit / maxChartValue) * 100);
            const paymentPct = Math.round((item.payment / maxChartValue) * 100);
            const isSelected = item.key === selectedMonth;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedMonth(item.key)}
                className="flex h-full flex-col items-center justify-end gap-2 group"
              >
                <div className="flex h-full w-full max-w-[44px] items-end justify-center gap-1">
                  <div
                    className="w-1/2 rounded-t-md bg-red-500 transition-transform group-hover:opacity-90"
                    style={{height: `${Math.max(item.credit > 0 ? 6 : 2, creditPct)}%`}}
                    title={`${t.credit}: ${formatAmount(item.credit)} ${t.currencyShort}`}
                  />
                  <div
                    className="w-1/2 rounded-t-md bg-emerald-500 transition-transform group-hover:opacity-90"
                    style={{height: `${Math.max(item.payment > 0 ? 6 : 2, paymentPct)}%`}}
                    title={`${t.payment}: ${formatAmount(item.payment)} ${t.currencyShort}`}
                  />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    isSelected ? 'text-slate-900 underline underline-offset-4' : 'text-slate-500'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Customer Balances & Closed Months Archive */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">
              {t.customerBalances}
            </h3>
            <span className="text-xs text-slate-500">{customers.length}</span>
          </div>

          {customersWithBalances.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              {t.noTransactions}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {customersWithBalances.map((c) => {
                const hasDebt = c.remainingBalance > 0;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOpenCustomer(c.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3 text-left hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {c.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {c.phone || c.code}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          hasDebt ? 'text-red-600' : 'text-emerald-600'
                        }`}
                      >
                        {formatAmount(c.remainingBalance)} {t.currencyShort}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {hasDebt ? t.unpaid : t.settled}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <Archive className="h-4 w-4 text-slate-500" />
            <h3 className="text-sm font-semibold text-slate-900">
              {t.closedMonths}
            </h3>
          </div>

          {sortedClosings.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              {t.noClosedMonths}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {sortedClosings.map((cl) => (
                <div key={cl.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {formatMonthLabel(cl.monthKey)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatDate(cl.closedAt)}
                    </p>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span>
                      {t.credit}:{' '}
                      <strong className="font-mono tabular-nums text-red-600">
                        {formatAmount(cl.totalCredit)}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.payment}:{' '}
                      <strong className="font-mono tabular-nums text-emerald-600">
                        {formatAmount(cl.totalPayments)}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.outstandingAtClose}:{' '}
                      <strong className="font-mono tabular-nums text-slate-900">
                        {formatAmount(cl.outstandingAtClose)}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {confirmOpen && (
        <ConfirmDialog
          title={t.closeMonth}
          message={`${t.closeMonthConfirm} (${formatMonthLabel(selectedMonth)})`}
          confirmLabel={t.confirm}
          cancelLabel={t.cancel}
          onConfirm={handleConfirmCloseMonth}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
};
