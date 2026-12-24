/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {BarChart3, Home, Lock, Settings} from 'lucide-react';
import {ConfirmDialog} from './components/ConfirmDialog';
import {CustomerFormModal} from './components/CustomerFormModal';
import {CustomerLookupView} from './components/CustomerLookupView';
import {HomeView} from './components/HomeView';
import {LanguageSwitcher} from './components/LanguageSwitcher';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PinLockScreen} from './components/PinLockScreen';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ReportsView} from './components/ReportsView';
import {SettingsView} from './components/SettingsView';
import {TransactionFormModal} from './components/TransactionFormModal';
import {DICTIONARY} from './i18n';
import {
  createDefaultShop,
  createSampleData,
  generateCustomerCode,
  generateId,
  LedgerState,
  loadLedgerState,
  recomputeCustomers,
  saveLedgerState,
} from './lib/storage';
import {
  AppMode,
  AppTab,
  Customer,
  Language,
  MonthlyClosing,
  ShopProfile,
  Transaction,
  TransactionType,
  Unit,
} from './types';

export default function App() {
  const [state, setState] = useState<LedgerState | null>(null);
  const [mode, setMode] = useState<AppMode>('locked');
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  );

  // Modal states
  const [customerModal, setCustomerModal] = useState<{
    open: boolean;
    editing: Customer | null;
  }>({open: false, editing: null});

  const [txModal, setTxModal] = useState<{
    open: boolean;
    customer: Customer | null;
    defaultType: TransactionType;
    editing: Transaction | null;
  }>({open: false, customer: null, defaultType: 'credit', editing: null});

  const [deleteCustomerTarget, setDeleteCustomerTarget] =
    useState<Customer | null>(null);
  const [deleteTxTarget, setDeleteTxTarget] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void loadLedgerState().then((loaded) => {
      if (active) setState(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const commitState = useCallback((updater: (prev: LedgerState) => LedgerState) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      void saveLedgerState(next);
      return next;
    });
  }, []);

  const language: Language = state?.shop.language ?? 'en';
  const t = useMemo(() => DICTIONARY[language], [language]);

  const handleLanguageChange = useCallback(
    (lang: Language) => {
      commitState((prev) => ({
        ...prev,
        shop: {...prev.shop, language: lang, updatedAt: Date.now()},
      }));
    },
    [commitState],
  );

  const handleUpdateShop = useCallback(
    (patch: Partial<ShopProfile>) => {
      commitState((prev) => ({
        ...prev,
        shop: {...prev.shop, ...patch, updatedAt: Date.now()},
      }));
    },
    [commitState],
  );

  const handleSaveCustomer = useCallback(
    (data: {name: string; phone: string; notes: string}) => {
      const now = Date.now();
      if (customerModal.editing) {
        const targetId = customerModal.editing.id;
        commitState((prev) => ({
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === targetId
              ? {...c, ...data, updatedAt: now}
              : c,
          ),
        }));
      } else {
        let newId = '';
        commitState((prev) => {
          newId = generateId('cust');
          const nextCustomer: Customer = {
            id: newId,
            code: generateCustomerCode(prev.customers),
            name: data.name,
            phone: data.phone,
            notes: data.notes,
            totalCredit: 0,
            totalPaid: 0,
            remainingBalance: 0,
            createdAt: now,
            updatedAt: now,
          };
          return {
            ...prev,
            customers: [nextCustomer, ...prev.customers],
          };
        });
        window.setTimeout(() => {
          if (newId) setSelectedCustomerId(newId);
        }, 0);
      }
      setCustomerModal({open: false, editing: null});
      showToast(t.saved);
    },
    [customerModal.editing, commitState, showToast, t.saved],
  );

  const handleConfirmDeleteCustomer = useCallback(() => {
    if (!deleteCustomerTarget) return;
    const id = deleteCustomerTarget.id;
    commitState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== id),
      transactions: prev.transactions.filter((tx) => tx.customerId !== id),
    }));
    if (selectedCustomerId === id) {
      setSelectedCustomerId(null);
    }
    setDeleteCustomerTarget(null);
  }, [deleteCustomerTarget, commitState, selectedCustomerId]);

  const handleSaveTransaction = useCallback(
    (data: {
      type: TransactionType;
      itemName: string;
      quantity: number;
      unit: Unit;
      unitPrice: number;
      amount: number;
      note: string;
      createdAt: number;
    }) => {
      if (!txModal.customer) return;
      const customerId = txModal.customer.id;
      const now = Date.now();

      commitState((prev) => {
        let nextTxs: Transaction[];
        if (txModal.editing) {
          const editId = txModal.editing.id;
          nextTxs = prev.transactions.map((tx) =>
            tx.id === editId ? {...tx, ...data} : tx,
          );
        } else {
          const newTx: Transaction = {
            id: generateId('tx'),
            customerId,
            ...data,
          };
          nextTxs = [newTx, ...prev.transactions];
        }
        const nextCustomers = recomputeCustomers(prev.customers, nextTxs).map(
          (c) => (c.id === customerId ? {...c, updatedAt: now} : c),
        );
        return {
          ...prev,
          customers: nextCustomers,
          transactions: nextTxs,
        };
      });

      setTxModal({
        open: false,
        customer: null,
        defaultType: 'credit',
        editing: null,
      });
      showToast(t.saved);
    },
    [txModal, commitState, showToast, t.saved],
  );

  const handleConfirmDeleteTransaction = useCallback(() => {
    if (!deleteTxTarget) return;
    const txId = deleteTxTarget;
    commitState((prev) => {
      const nextTxs = prev.transactions.filter((tx) => tx.id !== txId);
      return {
        ...prev,
        customers: recomputeCustomers(prev.customers, nextTxs),
        transactions: nextTxs,
      };
    });
    setDeleteTxTarget(null);
    setTxModal({
      open: false,
      customer: null,
      defaultType: 'credit',
      editing: null,
    });
  }, [deleteTxTarget, commitState]);

  const handleCloseMonth = useCallback(
    (snapshot: Omit<MonthlyClosing, 'id' | 'closedAt'>) => {
      commitState((prev) => {
        const entry: MonthlyClosing = {
          id: generateId('close'),
          closedAt: Date.now(),
          ...snapshot,
        };
        return {
          ...prev,
          closings: [entry, ...prev.closings.filter((c) => c.monthKey !== snapshot.monthKey)],
        };
      });
      showToast(t.monthClosedSuccess);
    },
    [commitState, showToast, t.monthClosedSuccess],
  );

  const handleLoadSampleData = useCallback(() => {
    const sample = createSampleData();
    commitState((prev) => ({
      ...prev,
      customers: sample.customers,
      transactions: sample.transactions,
    }));
    showToast(t.saved);
  }, [commitState, showToast, t.saved]);

  const handleRestoreState = useCallback((next: LedgerState) => {
    setState(next);
    setSelectedCustomerId(null);
    void saveLedgerState(next);
  }, []);

  const handleClearAllData = useCallback(() => {
    void createDefaultShop().then((freshShop) => {
      const next: LedgerState = {
        shop: {...freshShop, language, pinHash: state?.shop.pinHash ?? freshShop.pinHash},
        customers: [],
        transactions: [],
        closings: [],
      };
      setState(next);
      setSelectedCustomerId(null);
      void saveLedgerState(next);
      showToast(t.saved);
    });
  }, [language, state?.shop.pinHash, showToast, t.saved]);

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F172A] text-white">
        <img
          src="/pwa-192x192.png"
          alt="Dubie Debter"
          className="h-16 w-16 rounded-2xl"
        />
      </div>
    );
  }

  if (mode === 'locked') {
    return (
      <>
        <OfflineIndicator t={t} />
        <PinLockScreen
          shopName={state.shop.shopName}
          pinHash={state.shop.pinHash}
          language={language}
          t={t}
          onLanguageChange={handleLanguageChange}
          onUnlock={() => setMode('shopkeeper')}
          onOpenCustomerLookup={() => setMode('customer')}
        />
      </>
    );
  }

  if (mode === 'customer') {
    return (
      <>
        <OfflineIndicator t={t} />
        <CustomerLookupView
          shop={state.shop}
          customers={state.customers}
          transactions={state.transactions}
          language={language}
          t={t}
          onLanguageChange={handleLanguageChange}
          onBackToLogin={() => setMode('locked')}
        />
      </>
    );
  }

  const navItems: {id: AppTab; label: string; icon: React.ComponentType<{className?: string}>}[] = [
    {id: 'home', label: t.home, icon: Home},
    {id: 'reports', label: t.reports, icon: BarChart3},
    {id: 'settings', label: t.setting, icon: Settings},
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <OfflineIndicator t={t} />

      {/* Desktop Left Rail */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-[#0F172A] lg:text-white">
        <div className="flex items-center gap-3 px-5 py-6">
          <img
            src="/pwa-192x192.png"
            alt={t.appName}
            className="h-10 w-10 rounded-xl shrink-0"
          />
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-white">
              {t.appName}
            </h1>
            <p className="truncate text-[11px] text-slate-400">
              {state.shop.shopName}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <LanguageSwitcher
            language={language}
            onChange={handleLanguageChange}
            tone="dark"
            compact
          />
          <div className="flex flex-col gap-2">
            <PWAInstallButton t={t} variant="onDark" />
            <button
              type="button"
              onClick={() => setMode('locked')}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{t.lockApp}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        {/* Mobile Top Bar (48px) */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md lg:hidden">
          <div className="flex h-12 items-center justify-between gap-2 px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/pwa-192x192.png"
                alt={t.appName}
                className="h-7 w-7 rounded-lg shrink-0"
              />
              <span className="truncate text-sm font-bold text-slate-900">
                {t.appName}
              </span>
            </div>
            <LanguageSwitcher
              language={language}
              onChange={handleLanguageChange}
              compact
            />
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
          {activeTab === 'home' && (
            <HomeView
              shop={state.shop}
              customers={state.customers}
              transactions={state.transactions}
              selectedCustomerId={selectedCustomerId}
              t={t}
              onSelectCustomer={setSelectedCustomerId}
              onAddCustomer={() => setCustomerModal({open: true, editing: null})}
              onEditCustomer={(c) => setCustomerModal({open: true, editing: c})}
              onDeleteCustomer={(c) => setDeleteCustomerTarget(c)}
              onAddTransaction={(customer, type) =>
                setTxModal({open: true, customer, defaultType: type, editing: null})
              }
              onEditTransaction={(customer, tx) =>
                setTxModal({
                  open: true,
                  customer,
                  defaultType: tx.type,
                  editing: tx,
                })
              }
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              shop={state.shop}
              customers={state.customers}
              transactions={state.transactions}
              closings={state.closings}
              t={t}
              onCloseMonth={handleCloseMonth}
              onOpenCustomer={(id) => {
                setSelectedCustomerId(id);
                setActiveTab('home');
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              t={t}
              onLanguageChange={handleLanguageChange}
              onUpdateShop={handleUpdateShop}
              onRestoreState={handleRestoreState}
              onClearAllData={handleClearAllData}
              onLockApp={() => setMode('locked')}
              onOpenCustomerLookup={() => setMode('customer')}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom 3-Tab Navigation Bar (64px) */}
      <nav
        aria-label="Primary"
        className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 pb-safe backdrop-blur-md lg:hidden"
      >
        <div className="grid h-16 grid-cols-3 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex h-full flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#0F172A]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" />
                <span
                  className={`text-[11px] leading-none whitespace-nowrap ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {customerModal.open && (
        <CustomerFormModal
          t={t}
          initial={customerModal.editing}
          onSave={handleSaveCustomer}
          onClose={() => setCustomerModal({open: false, editing: null})}
        />
      )}

      {txModal.open && txModal.customer && (
        <TransactionFormModal
          t={t}
          customerName={txModal.customer.name}
          defaultType={txModal.defaultType}
          initial={txModal.editing}
          onSave={handleSaveTransaction}
          onDelete={(txId) => setDeleteTxTarget(txId)}
          onClose={() =>
            setTxModal({
              open: false,
              customer: null,
              defaultType: 'credit',
              editing: null,
            })
          }
        />
      )}

      {deleteCustomerTarget && (
        <ConfirmDialog
          title={t.deleteCustomer}
          message={`${deleteCustomerTarget.name} — ${t.deleteCustomerConfirm}`}
          confirmLabel={t.delete}
          cancelLabel={t.cancel}
          tone="danger"
          onConfirm={handleConfirmDeleteCustomer}
          onCancel={() => setDeleteCustomerTarget(null)}
        />
      )}

      {deleteTxTarget && (
        <ConfirmDialog
          title={t.deleteEntry}
          message={t.deleteTransactionConfirm}
          confirmLabel={t.delete}
          cancelLabel={t.cancel}
          tone="danger"
          onConfirm={handleConfirmDeleteTransaction}
          onCancel={() => setDeleteTxTarget(null)}
        />
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl lg:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
