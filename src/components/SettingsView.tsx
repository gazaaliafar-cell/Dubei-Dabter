import React, {useRef, useState} from 'react';
import {
  ChevronRight,
  Download,
  FileText,
  Info,
  KeyRound,
  Lock,
  Search,
  Shield,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {Dictionary} from '../i18n';
import {downloadFile} from '../lib/format';
import {
  buildBackupJson,
  hashPin,
  LedgerState,
  loadSavedRating,
  parseBackupJson,
  saveLocalRating,
} from '../lib/storage';
import {Language, ShopProfile} from '../types';
import {ConfirmDialog} from './ConfirmDialog';
import {LanguageSwitcher} from './LanguageSwitcher';
import {PWAInstallButton} from './PWAInstallButton';

type InfoModalType = 'about' | 'privacy' | 'terms' | 'rate' | null;

interface SettingsViewProps {
  state: LedgerState;
  t: Dictionary;
  onLanguageChange: (lang: Language) => void;
  onUpdateShop: (patch: Partial<ShopProfile>) => void;
  onRestoreState: (next: LedgerState) => void;
  onClearAllData: () => void;
  onLockApp: () => void;
  onOpenCustomerLookup: () => void;
  onToast: (message: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  t,
  onLanguageChange,
  onUpdateShop,
  onRestoreState,
  onClearAllData,
  onLockApp,
  onOpenCustomerLookup,
  onToast,
}) => {
  const {shop} = state;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [shopName, setShopName] = useState(shop.shopName);
  const [ownerName, setOwnerName] = useState(shop.ownerName);
  const [phone, setPhone] = useState(shop.phone);
  const [email, setEmail] = useState(shop.email);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const savedRating = loadSavedRating();
  const [ratingStars, setRatingStars] = useState(savedRating?.stars ?? 5);
  const [ratingComment, setRatingComment] = useState(savedRating?.comment ?? '');
  const [ratingSaved, setRatingSaved] = useState(false);

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateShop({
      shopName: shopName.trim() || 'Dubie Debter',
      ownerName: ownerName.trim() || 'Gazali Yasin Darsa',
      phone: phone.trim(),
      email: email.trim(),
    });
    onToast(t.saved);
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    const curHash = await hashPin(currentPin);
    if (curHash !== shop.pinHash) {
      setPinError(t.wrongPin);
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setPinError(t.pinMustBe4Digits);
      return;
    }
    if (newPin !== confirmPin) {
      setPinError(t.pinMismatch);
      return;
    }
    const nextHash = await hashPin(newPin);
    onUpdateShop({pinHash: nextHash});
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    onToast(t.pinUpdated);
  };

  const handleExportBackup = () => {
    const json = buildBackupJson(state);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(json, `dubie-debter-backup-${stamp}.json`, 'application/json');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = parseBackupJson(raw);
      if (!parsed) {
        onToast(t.backupError);
      } else {
        onRestoreState(parsed);
        onToast(t.backupRestored);
      }
    } catch {
      onToast(t.backupError);
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveRating = (e: React.FormEvent) => {
    e.preventDefault();
    saveLocalRating(ratingStars, ratingComment.trim());
    setRatingSaved(true);
    onToast(t.rateUsThankYou);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Language Switcher & App Install */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {t.changeLanguage}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              አማርኛ · Qafar Af · English
            </p>
          </div>
          <LanguageSwitcher language={shop.language} onChange={onLanguageChange} />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
          <PWAInstallButton t={t} variant="primary" />
          <button
            type="button"
            onClick={onOpenCustomerLookup}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Search className="h-4 w-4 text-slate-600" />
            <span>{t.switchToCustomerView}</span>
          </button>
          <button
            type="button"
            onClick={onLockApp}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Lock className="h-4 w-4 text-slate-600" />
            <span>{t.lockApp}</span>
          </button>
        </div>
      </section>

      {/* Shop Profile */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">{t.shopDetails}</h2>
        <form onSubmit={handleSaveShop} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-600">
              {t.shopName}
            </label>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">
              {t.ownerName}
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">
              {t.phoneNumber}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {t.save}
            </button>
          </div>
        </form>
      </section>

      {/* Change PIN */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-slate-600" />
          <h2 className="text-sm font-semibold text-slate-900">{t.changePin}</h2>
        </div>
        <form onSubmit={handleChangePin} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
            placeholder={t.currentPin}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm tracking-widest text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
            placeholder={t.newPin}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm tracking-widest text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
            placeholder={t.confirmPin}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm tracking-widest text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {t.save}
            </button>
            {pinError && (
              <span className="text-xs font-medium text-red-600">{pinError}</span>
            )}
          </div>
        </form>
      </section>

      {/* Offline Backup & Restore */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          {t.localBackupTitle}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {t.localBackupHint}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>{t.exportBackup}</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Upload className="h-4 w-4" />
            <span>{t.importBackup}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100 whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            <span>{t.clearAllData}</span>
          </button>
        </div>
      </section>

      {/* Legal & Info Links */}
      <section className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        {[
          {key: 'about' as const, label: t.aboutUs, icon: Info},
          {key: 'terms' as const, label: t.termsAndConditions, icon: FileText},
          {key: 'privacy' as const, label: t.privacyPolicy, icon: Shield},
          {key: 'rate' as const, label: t.rateUs, icon: Star},
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setRatingSaved(false);
                setInfoModal(item.key);
              }}
              className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-slate-50 first:rounded-t-2xl last:rounded-b-2xl"
            >
              <div className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-slate-600" />
                <span className="text-sm font-medium text-slate-900">
                  {item.label}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          );
        })}
      </section>

      <p className="pb-4 text-center text-xs text-slate-500">
        {t.appName} · Gazali Yasin Darsa · 0910002291 · gazaaliafar@gmail.com
      </p>

      {/* Legal & Rate Us Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-sheet-in max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 text-slate-900 shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {infoModal === 'about'
                  ? t.aboutUs
                  : infoModal === 'privacy'
                    ? t.privacyPolicy
                    : infoModal === 'terms'
                      ? t.termsAndConditions
                      : t.rateUs}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label={t.close}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {infoModal === 'about' && (
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt={t.appName}
                    className="h-14 w-14 rounded-2xl shrink-0"
                  />
                  <div>
                    <p className="text-base font-bold text-slate-900">
                      Dubie Debter
                    </p>
                    <p className="text-xs text-slate-500">
                      ዱቤ ደብተር · Magoyta Daftara
                    </p>
                  </div>
                </div>
                <p>{t.aboutBody}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href="tel:+251910002291"
                    className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    +251 910 002 291
                  </a>
                  <a
                    href="mailto:gazaaliafar@gmail.com"
                    className="inline-flex min-h-[42px] items-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    gazaaliafar@gmail.com
                  </a>
                </div>
              </div>
            )}

            {infoModal === 'privacy' && (
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                {t.privacyPoints.map((point, i) => (
                  <li key={i}>
                    <span className="font-semibold text-slate-900">{i + 1}. </span>
                    {point}
                  </li>
                ))}
              </ol>
            )}

            {infoModal === 'terms' && (
              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {t.termsBody}
              </p>
            )}

            {infoModal === 'rate' && (
              <form onSubmit={handleSaveRating} className="mt-4 space-y-4">
                <p className="text-sm text-slate-600">{t.rateUsPrompt}</p>
                <div className="flex items-center justify-center gap-2 py-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingStars(star)}
                      aria-label={`${star} stars`}
                      className="flex h-12 w-12 items-center justify-center rounded-xl hover:bg-amber-50"
                    >
                      <Star
                        className={`h-7 w-7 transition-colors ${
                          star <= ratingStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                  placeholder={t.feedbackPlaceholder}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
                {ratingSaved && (
                  <p className="text-xs font-semibold text-emerald-700">
                    {t.rateUsThankYou}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="min-h-[44px] flex-1 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    {t.submitRating}
                  </button>
                  <a
                    href={`mailto:gazaaliafar@gmail.com?subject=${encodeURIComponent(
                      `Dubie Debter Rating: ${ratingStars}/5`,
                    )}&body=${encodeURIComponent(ratingComment)}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {t.sendFeedback}
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {confirmClearOpen && (
        <ConfirmDialog
          title={t.clearAllData}
          message={t.clearAllConfirm}
          confirmLabel={t.delete}
          cancelLabel={t.cancel}
          tone="danger"
          onConfirm={() => {
            onClearAllData();
            setConfirmClearOpen(false);
          }}
          onCancel={() => setConfirmClearOpen(false)}
        />
      )}
    </div>
  );
};
