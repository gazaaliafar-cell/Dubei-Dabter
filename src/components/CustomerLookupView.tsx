import React, {useMemo, useState} from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Printer,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {Dictionary} from '../i18n';
import {buildStatementText, formatAmount, formatDate} from '../lib/format';
import {Customer, Language, ShopProfile, Transaction} from '../types';
import {LanguageSwitcher} from './LanguageSwitcher';

interface CustomerLookupViewProps {
  shop: ShopProfile;
  customers: Customer[];
  transactions: Transaction[];
  language: Language;
  t: Dictionary;
  onLanguageChange: (lang: Language) => void;
  onBackToLogin: () => void;
}

export const CustomerLookupView: React.FC<CustomerLookupViewProps> = ({
  shop,
  customers,
  transactions,
  language,
  t,
  onLanguageChange,
  onBackToLogin,
}) => {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [matchedCustomerId, setMatchedCustomerId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const matchedCustomer = useMemo(
    () => customers.find((c) => c.id === matchedCustomerId) ?? null,
    [customers, matchedCustomerId],
  );

  const customerTxs = useMemo(() => {
    if (!matchedCustomer) return [];
    return transactions
      .filter((tx) => tx.customerId === matchedCustomer.id)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [transactions, matchedCustomer]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toLowerCase().replace(/[\s-]/g, '');
    if (!cleaned) return;
    setSearched(true);
    const match = customers.find((c) => {
      const phoneNorm = c.phone.toLowerCase().replace(/[\s-]/g, '');
      const codeNorm = c.code.toLowerCase().replace(/[\s-]/g, '');
      return (
        phoneNorm === cleaned ||
        (cleaned.length >= 6 && phoneNorm.endsWith(cleaned)) ||
        codeNorm === cleaned
      );
    });
    setMatchedCustomerId(match ? match.id : null);
  };

  const handleCopy = async () => {
    if (!matchedCustomer) return;
    const text = buildStatementText(shop, matchedCustomer, customerTxs, t);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>{t.switchToShopkeeper}</span>
          </button>
          <LanguageSwitcher
            language={language}
            onChange={onLanguageChange}
            compact
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt={t.appName}
              className="h-11 w-11 rounded-xl shrink-0"
            />
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {t.customerLookupTitle}
              </h1>
              <p className="text-xs text-slate-500">
                {shop.shopName} · {t.readOnlyNotice}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {t.customerLookupSubtitle}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearched(false);
                }}
                placeholder={t.lookupPlaceholder}
                className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {t.checkBalance}
            </button>
          </form>

          {searched && !matchedCustomer && (
            <p className="mt-4 text-sm font-medium text-red-600">
              {t.lookupNotFound}
            </p>
          )}
        </div>

        {matchedCustomer && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {matchedCustomer.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {matchedCustomer.code} · {matchedCustomer.phone || '-'}
                </p>
              </div>
              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copied ? t.copied : t.copyStatement}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{t.printPdf}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">{t.totalCredit}</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatAmount(matchedCustomer.totalCredit)} {t.currencyShort}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.totalPaid}</p>
                <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-600">
                  {formatAmount(matchedCustomer.totalPaid)} {t.currencyShort}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.remainingBalance}</p>
                <p
                  className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                    matchedCustomer.remainingBalance > 0
                      ? 'text-red-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {formatAmount(matchedCustomer.remainingBalance)} {t.currencyShort}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>{t.readOnlyNotice}</span>
            </div>

            <h3 className="mt-6 text-sm font-semibold text-slate-900">
              {t.history}
            </h3>
            {customerTxs.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">{t.noTransactions}</p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                {customerTxs.map((tx) => {
                  const isCredit = tx.type === 'credit';
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {isCredit
                            ? tx.itemName
                            : `${t.payment}${tx.note ? ` · ${tx.note}` : ''}`}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatDate(tx.createdAt)}
                          {isCredit &&
                            ` · ${tx.quantity} ${t.unitLabels[tx.unit]} × ${formatAmount(tx.unitPrice)}`}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`font-mono text-sm font-semibold tabular-nums ${
                            isCredit ? 'text-red-600' : 'text-emerald-600'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatAmount(tx.amount)} {t.currencyShort}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {isCredit ? t.credit : t.payment}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
