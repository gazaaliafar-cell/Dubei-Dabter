import React, {useMemo, useState} from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  Pencil,
  Printer,
  Share2,
  Trash2,
} from 'lucide-react';
import {Dictionary} from '../i18n';
import {
  buildStatementText,
  formatAmount,
  formatDate,
  normalizePhoneForWhatsApp,
} from '../lib/format';
import {Customer, ShopProfile, Transaction, TransactionType} from '../types';

interface CustomerDetailViewProps {
  shop: ShopProfile;
  customer: Customer;
  transactions: Transaction[];
  t: Dictionary;
  onBack?: () => void;
  onAddTransaction: (type: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
  onEditCustomer: () => void;
  onDeleteCustomer: () => void;
}

export const CustomerDetailView: React.FC<CustomerDetailViewProps> = ({
  shop,
  customer,
  transactions,
  t,
  onBack,
  onAddTransaction,
  onEditTransaction,
  onEditCustomer,
  onDeleteCustomer,
}) => {
  const [copied, setCopied] = useState(false);

  const sortedTxs = useMemo(
    () => [...transactions].sort((a, b) => b.createdAt - a.createdAt),
    [transactions],
  );

  const statementText = useMemo(
    () => buildStatementText(shop, customer, sortedTxs, t),
    [shop, customer, sortedTxs, t],
  );

  const whatsappHref = useMemo(() => {
    const num = normalizePhoneForWhatsApp(customer.phone);
    const encoded = encodeURIComponent(statementText);
    return num ? `https://wa.me/${num}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  }, [customer.phone, statementText]);

  const smsHref = useMemo(() => {
    const encoded = encodeURIComponent(statementText);
    return `sms:${customer.phone || ''}?body=${encoded}`;
  }, [customer.phone, statementText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(statementText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const hasDebt = customer.remainingBalance > 0;

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={t.back}
              className="no-print -ml-2 flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 shrink-0 lg:hidden"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-slate-900">
              {customer.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {customer.code}
              {customer.phone && ` · ${customer.phone}`}
              {customer.notes && ` · ${customer.notes}`}
            </p>
          </div>
        </div>

        <div className="no-print flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onEditCustomer}
            aria-label={t.editCustomer}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDeleteCustomer}
            aria-label={t.deleteCustomer}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Balance Summary Card */}
      <div className="rounded-2xl bg-[#0F172A] p-5 text-white sm:p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-300">
              {t.remainingBalance}
            </p>
            <p
              className={`mt-1 font-mono text-3xl font-bold tabular-nums ${
                hasDebt ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {formatAmount(customer.remainingBalance)}{' '}
              <span className="text-lg font-medium">{t.currencyShort}</span>
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-300">
            {hasDebt ? t.unpaid : t.settled}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
          <div>
            <p className="text-[11px] text-slate-400">{t.totalCredit}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-white">
              {formatAmount(customer.totalCredit)} {t.currencyShort}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">{t.totalPaid}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-emerald-400">
              {formatAmount(customer.totalPaid)} {t.currencyShort}
            </p>
          </div>
        </div>
      </div>

      {/* Primary Credit / Payment CTAs */}
      <div className="no-print grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onAddTransaction('credit')}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 whitespace-nowrap"
        >
          <ArrowUpRight className="h-4 w-4 shrink-0" />
          <span>{t.recordCredit}</span>
        </button>
        <button
          type="button"
          onClick={() => onAddTransaction('payment')}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
        >
          <ArrowDownLeft className="h-4 w-4 shrink-0" />
          <span>{t.recordPayment}</span>
        </button>
      </div>

      {/* Share Statement Row */}
      <div className="no-print flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
          <span>{t.shareWhatsApp}</span>
        </a>
        <a
          href={smsHref}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Share2 className="h-3.5 w-3.5 text-slate-600" />
          <span>{t.shareSms}</span>
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-slate-600" />
          )}
          <span>{copied ? t.copied : t.copyStatement}</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Printer className="h-3.5 w-3.5 text-slate-600" />
          <span>{t.printPdf}</span>
        </button>
      </div>

      {/* Transaction History */}
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">{t.history}</h3>
          <span className="text-xs text-slate-500">
            {sortedTxs.length} {t.transactions}
          </span>
        </div>

        {sortedTxs.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center text-sm text-slate-500">
            {t.noTransactions}
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {sortedTxs.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onEditTransaction(tx)}
                  className="flex min-h-[64px] w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-slate-50 first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {isCredit
                        ? tx.itemName
                        : `${t.payment}${tx.note ? ` · ${tx.note}` : ''}`}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDate(tx.createdAt)}
                      {isCredit &&
                        ` · ${tx.quantity} ${t.unitLabels[tx.unit]} × ${formatAmount(tx.unitPrice)}`}
                      {isCredit && tx.note && ` · ${tx.note}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-mono text-sm font-bold tabular-nums ${
                        isCredit ? 'text-red-600' : 'text-emerald-600'
                      }`}
                    >
                      {isCredit ? '+' : '-'}
                      {formatAmount(tx.amount)} {t.currencyShort}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                      {isCredit ? t.credit : t.payment}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
