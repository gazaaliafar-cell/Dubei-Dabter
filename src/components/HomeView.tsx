import React, {useMemo, useState} from 'react';
import {
  ChevronRight,
  Plus,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import {Dictionary} from '../i18n';
import {formatAmount, formatDate} from '../lib/format';
import {Customer, ShopProfile, Transaction, TransactionType} from '../types';
import {CustomerDetailView} from './CustomerDetailView';

type FilterStatus = 'all' | 'unpaid' | 'settled';

interface HomeViewProps {
  shop: ShopProfile;
  customers: Customer[];
  transactions: Transaction[];
  selectedCustomerId: string | null;
  t: Dictionary;
  onSelectCustomer: (id: string | null) => void;
  onAddCustomer: () => void;
  onEditCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customer: Customer) => void;
  onAddTransaction: (customer: Customer, type: TransactionType) => void;
  onEditTransaction: (customer: Customer, tx: Transaction) => void;
  onLoadSampleData: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  shop,
  customers,
  transactions,
  selectedCustomerId,
  t,
  onSelectCustomer,
  onAddCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onAddTransaction,
  onEditTransaction,
  onLoadSampleData,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterStatus>('all');

  const totals = useMemo(() => {
    let totalCredit = 0;
    let totalPaid = 0;
    let activeDebtors = 0;
    for (const c of customers) {
      totalCredit += c.totalCredit;
      totalPaid += c.totalPaid;
      if (c.remainingBalance > 0) activeDebtors++;
    }
    return {
      totalCredit,
      totalPaid,
      totalRemaining: totalCredit - totalPaid,
      activeDebtors,
    };
  }, [customers]);

  const txCountByCustomer = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      map.set(tx.customerId, (map.get(tx.customerId) ?? 0) + 1);
    }
    return map;
  }, [transactions]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers
      .filter((c) => {
        if (filter === 'unpaid' && c.remainingBalance <= 0) return false;
        if (filter === 'settled' && c.remainingBalance > 0) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (b.remainingBalance !== a.remainingBalance) {
          return b.remainingBalance - a.remainingBalance;
        }
        return b.updatedAt - a.updatedAt;
      });
  }, [customers, search, filter]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId],
  );

  const selectedCustomerTxs = useMemo(() => {
    if (!selectedCustomer) return [];
    return transactions.filter((tx) => tx.customerId === selectedCustomer.id);
  }, [transactions, selectedCustomer]);

  // On mobile when a customer is open, show full detail view cleanly
  if (selectedCustomer) {
    return (
      <div className="lg:grid lg:grid-cols-12 lg:gap-6">
        {/* Desktop left customer list */}
        <div className="hidden lg:col-span-5 lg:block">
          <CustomerListPane
            customers={customers}
            filteredCustomers={filteredCustomers}
            selectedCustomerId={selectedCustomerId}
            search={search}
            filter={filter}
            totals={totals}
            txCountByCustomer={txCountByCustomer}
            t={t}
            onSearchChange={setSearch}
            onFilterChange={setFilter}
            onSelectCustomer={onSelectCustomer}
            onAddCustomer={onAddCustomer}
            onLoadSampleData={onLoadSampleData}
          />
        </div>

        {/* Detail pane */}
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-6 lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-6">
            <CustomerDetailView
              shop={shop}
              customer={selectedCustomer}
              transactions={selectedCustomerTxs}
              t={t}
              onBack={() => onSelectCustomer(null)}
              onAddTransaction={(type) => onAddTransaction(selectedCustomer, type)}
              onEditTransaction={(tx) => onEditTransaction(selectedCustomer, tx)}
              onEditCustomer={() => onEditCustomer(selectedCustomer)}
              onDeleteCustomer={() => onDeleteCustomer(selectedCustomer)}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-12 lg:gap-6">
      <div className={customers.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'}>
        <CustomerListPane
          customers={customers}
          filteredCustomers={filteredCustomers}
          selectedCustomerId={selectedCustomerId}
          search={search}
          filter={filter}
          totals={totals}
          txCountByCustomer={txCountByCustomer}
          t={t}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
          onSelectCustomer={onSelectCustomer}
          onAddCustomer={onAddCustomer}
          onLoadSampleData={onLoadSampleData}
        />
      </div>

      {customers.length > 0 && (
        <div className="hidden lg:col-span-7 lg:flex">
          <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-12 text-center">
            <Users className="h-10 w-10 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              {t.customer}
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              {t.noCustomersSubtitle}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

interface CustomerListPaneProps {
  customers: Customer[];
  filteredCustomers: Customer[];
  selectedCustomerId: string | null;
  search: string;
  filter: FilterStatus;
  totals: {
    totalCredit: number;
    totalPaid: number;
    totalRemaining: number;
    activeDebtors: number;
  };
  txCountByCustomer: Map<string, number>;
  t: Dictionary;
  onSearchChange: (v: string) => void;
  onFilterChange: (f: FilterStatus) => void;
  onSelectCustomer: (id: string) => void;
  onAddCustomer: () => void;
  onLoadSampleData: () => void;
}

const CustomerListPane: React.FC<CustomerListPaneProps> = ({
  customers,
  filteredCustomers,
  selectedCustomerId,
  search,
  filter,
  totals,
  txCountByCustomer,
  t,
  onSearchChange,
  onFilterChange,
  onSelectCustomer,
  onAddCustomer,
  onLoadSampleData,
}) => {
  return (
    <div className="space-y-5">
      {/* Summary Navy Card */}
      <div className="rounded-2xl bg-[#0F172A] p-5 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-300">
              {t.remainingBalance}
            </p>
            <p className="mt-1 font-mono text-3xl font-bold tabular-nums tracking-tight text-white">
              {formatAmount(totals.totalRemaining)}{' '}
              <span className="text-base font-medium text-slate-300">
                {t.currencyShort}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onAddCustomer}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>{t.addCustomer}</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
          <div>
            <p className="text-[11px] text-slate-400">{t.totalCredit}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-red-300">
              {formatAmount(totals.totalCredit)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">{t.totalPaid}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-emerald-300">
              {formatAmount(totals.totalPaid)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">{t.activeDebtors}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
              {totals.activeDebtors} / {customers.length}
            </p>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {customers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <UserPlus className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            {t.noCustomersTitle}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
            {t.noCustomersSubtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onAddCustomer}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{t.addCustomer}</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <span>{t.loadSampleData}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Search + Filter Controls */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1">
              {(['all', 'unpaid', 'settled'] as FilterStatus[]).map((status) => {
                const active = filter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onFilterChange(status)}
                    className={`min-h-[36px] flex-1 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t[status]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customer List */}
          {filteredCustomers.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              {t.noMatchingCustomers}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {filteredCustomers.map((c) => {
                const isSelected = c.id === selectedCustomerId;
                const hasDebt = c.remainingBalance > 0;
                const count = txCountByCustomer.get(c.id) ?? 0;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCustomer(c.id)}
                    className={`flex min-h-[68px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl ${
                      isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {c.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {c.phone || c.code} · {count} {t.transactions} ·{' '}
                        {formatDate(c.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <p
                          className={`font-mono text-sm font-bold tabular-nums ${
                            hasDebt ? 'text-red-600' : 'text-emerald-600'
                          }`}
                        >
                          {formatAmount(c.remainingBalance)} {t.currencyShort}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {hasDebt ? t.unpaid : t.settled}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
