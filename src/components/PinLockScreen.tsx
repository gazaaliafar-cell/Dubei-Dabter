import React, {useCallback, useEffect, useState} from 'react';
import {ArrowRight, Delete, Search} from 'lucide-react';
import {Dictionary} from '../i18n';
import {hashPin} from '../lib/storage';
import {Language} from '../types';
import {LanguageSwitcher} from './LanguageSwitcher';
import {PWAInstallButton} from './PWAInstallButton';

interface PinLockScreenProps {
  shopName: string;
  pinHash: string;
  language: Language;
  t: Dictionary;
  onLanguageChange: (lang: Language) => void;
  onUnlock: () => void;
  onOpenCustomerLookup: () => void;
}

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'];

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  shopName,
  pinHash,
  language,
  t,
  onLanguageChange,
  onUnlock,
  onOpenCustomerLookup,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const verify = useCallback(
    async (candidate: string) => {
      setVerifying(true);
      try {
        const computed = await hashPin(candidate);
        if (computed === pinHash) {
          setError('');
          setPin('');
          onUnlock();
        } else {
          setError(t.wrongPin);
          setPin('');
        }
      } finally {
        setVerifying(false);
      }
    },
    [pinHash, onUnlock, t.wrongPin],
  );

  const handleDigit = useCallback(
    (d: string) => {
      if (verifying) return;
      setError('');
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + d;
        if (next.length === 4) {
          void verify(next);
        }
        return next;
      });
    },
    [verifying, verify],
  );

  const handleBackspace = useCallback(() => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace]);

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      <div className="mx-auto grid min-h-screen max-w-5xl grid-cols-1 items-center gap-8 px-5 py-8 lg:grid-cols-12 lg:gap-12 lg:px-10">
        {/* Brand Panel */}
        <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
          <div className="mb-6 flex w-full items-center justify-between lg:justify-start lg:gap-6">
            <LanguageSwitcher
              language={language}
              onChange={onLanguageChange}
              tone="dark"
            />
          </div>

          <img
            src="/pwa-192x192.png"
            alt={t.appName}
            className="h-20 w-20 rounded-2xl shadow-lg ring-1 ring-white/15 lg:h-24 lg:w-24"
          />

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-white [text-wrap:balance] lg:text-4xl">
            {t.appName}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-slate-300">
            ዱቤ ደብተር · Magoyta Daftara
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            {shopName} — {t.enterPinSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button
              type="button"
              onClick={onOpenCustomerLookup}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>{t.switchToCustomerView}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
            <PWAInstallButton t={t} variant="onDark" />
          </div>
        </div>

        {/* PIN Keypad Card */}
        <div className="mx-auto w-full max-w-sm rounded-3xl bg-white p-6 text-slate-900 shadow-2xl sm:p-8 lg:col-span-6">
          <div className="text-center">
            <p className="text-xs font-medium text-slate-500">{t.shopkeeper}</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              {t.enterPin}
            </h2>
          </div>

          {/* 4-dot PIN indicator */}
          <div
            className="mt-6 flex items-center justify-center gap-4"
            aria-label={`PIN length ${pin.length} of 4`}
          >
            {[0, 1, 2, 3].map((i) => {
              const filled = i < pin.length;
              return (
                <div
                  key={i}
                  className={`h-4 w-4 rounded-full border-2 transition-transform ${
                    error
                      ? 'border-red-500 bg-red-500'
                      : filled
                        ? 'scale-110 border-slate-900 bg-slate-900'
                        : 'border-slate-300 bg-transparent'
                  }`}
                />
              );
            })}
          </div>

          <div className="mt-3 min-h-[20px] text-center text-xs font-medium">
            {error ? (
              <span className="text-red-600">{error}</span>
            ) : (
              <span className="text-slate-500">{t.defaultPinHint}</span>
            )}
          </div>

          {/* Keypad */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            {KEYPAD.map((key, idx) => {
              if (key === '') {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPin('');
                      setError('');
                    }}
                    className="flex min-h-[56px] items-center justify-center rounded-2xl text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                  >
                    {t.clear}
                  </button>
                );
              }
              if (key === 'back') {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={handleBackspace}
                    aria-label="Backspace"
                    className="flex min-h-[56px] items-center justify-center rounded-2xl text-slate-700 transition-colors hover:bg-slate-100 active:scale-95"
                  >
                    <Delete className="h-5 w-5" />
                  </button>
                );
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={verifying}
                  onClick={() => handleDigit(key)}
                  className="flex min-h-[56px] items-center justify-center rounded-2xl bg-slate-100 font-mono text-xl font-semibold text-slate-900 transition-colors hover:bg-slate-200 active:scale-95 disabled:opacity-50"
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
