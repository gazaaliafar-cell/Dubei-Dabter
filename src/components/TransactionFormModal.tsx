import React, {useState} from 'react';
import {Trash2, X} from 'lucide-react';
import {Dictionary} from '../i18n';
import {
  formatAmount,
  fromInputDateValue,
  toInputDateValue,
} from '../lib/format';
import {roundMoney} from '../lib/storage';
import {Transaction, TransactionType, Unit} from '../types';

interface TransactionFormModalProps {
  t: Dictionary;
  customerName: string;
  defaultType: TransactionType;
  initial?: Transaction | null;
  onSave: (data: {
    type: TransactionType;
    itemName: string;
    quantity: number;
    unit: Unit;
    unitPrice: number;
    amount: number;
    note: string;
    createdAt: number;
  }) => void;
  onDelete?: (txId: string) => void;
  onClose: () => void;
}

const UNITS: Unit[] = ['kg', 'liter', 'gram', 'piece'];

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
  t,
  customerName,
  defaultType,
  initial,
  onSave,
  onDelete,
  onClose,
}) => {
  const [type, setType] = useState<TransactionType>(initial?.type ?? defaultType);
  const [itemName, setItemName] = useState(initial?.itemName ?? '');
  const [quantityStr, setQuantityStr] = useState(
    initial ? String(initial.quantity) : '1',
  );
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? 'kg');
  const [unitPriceStr, setUnitPriceStr] = useState(
    initial && initial.type === 'credit' ? String(initial.unitPrice) : '',
  );
  const [paymentAmountStr, setPaymentAmountStr] = useState(
    initial && initial.type === 'payment' ? String(initial.amount) : '',
  );
  const [note, setNote] = useState(initial?.note ?? '');
  const [dateStr, setDateStr] = useState(
    toInputDateValue(initial?.createdAt ?? Date.now()),
  );
  const [error, setError] = useState('');

  const quantity = parseFloat(quantityStr) || 0;
  const unitPrice = parseFloat(unitPriceStr) || 0;
  const computedCreditTotal = roundMoney(quantity * unitPrice);
  const paymentAmount = roundMoney(parseFloat(paymentAmountStr) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (type === 'credit') {
      if (!itemName.trim()) {
        setError(`${t.itemName} *`);
        return;
      }
      if (quantity <= 0 || unitPrice <= 0) {
        setError(`${t.quantity} & ${t.priceBirr} > 0`);
        return;
      }
      onSave({
        type: 'credit',
        itemName: itemName.trim(),
        quantity,
        unit,
        unitPrice,
        amount: computedCreditTotal,
        note: note.trim(),
        createdAt: fromInputDateValue(dateStr),
      });
    } else {
      if (paymentAmount <= 0) {
        setError(`${t.priceBirr} > 0`);
        return;
      }
      onSave({
        type: 'payment',
        itemName: '',
        quantity: 1,
        unit: 'piece',
        unitPrice: paymentAmount,
        amount: paymentAmount,
        note: note.trim(),
        createdAt: fromInputDateValue(dateStr),
      });
    }
  };

  const isCredit = type === 'credit';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-sheet-in max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 text-slate-900 shadow-2xl sm:rounded-2xl">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {initial
                ? t.editTransaction
                : isCredit
                  ? t.recordCredit
                  : t.recordPayment}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{customerName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Credit / Payment segmented toggle */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setType('credit');
              setError('');
            }}
            className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              isCredit
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.recordCredit}
          </button>
          <button
            type="button"
            onClick={() => {
              setType('payment');
              setError('');
            }}
            className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              !isCredit
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.recordPayment}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isCredit ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.itemName} *
                </label>
                <input
                  type="text"
                  autoFocus
                  value={itemName}
                  onChange={(e) => {
                    setItemName(e.target.value);
                    setError('');
                  }}
                  placeholder={t.recordItem}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.quantity} *
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    inputMode="decimal"
                    value={quantityStr}
                    onChange={(e) => {
                      setQuantityStr(e.target.value);
                      setError('');
                    }}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.unit}
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as Unit)}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {t.unitLabels[u]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.unitPrice} *
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  inputMode="decimal"
                  value={unitPriceStr}
                  onChange={(e) => {
                    setUnitPriceStr(e.target.value);
                    setError('');
                  }}
                  placeholder="0.00"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 font-mono text-sm tabular-nums text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-red-50 px-4 py-3">
                <span className="text-xs font-semibold text-red-900">
                  {t.totalAmount}
                </span>
                <span className="font-mono text-lg font-bold tabular-nums text-red-700">
                  {formatAmount(computedCreditTotal)} {t.currencyShort}
                </span>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.priceBirr} *
              </label>
              <input
                type="number"
                step="any"
                min="0"
                autoFocus
                inputMode="decimal"
                value={paymentAmountStr}
                onChange={(e) => {
                  setPaymentAmountStr(e.target.value);
                  setError('');
                }}
                placeholder="0.00"
                className="mt-1.5 min-h-[52px] w-full rounded-xl border border-slate-300 bg-white px-4 font-mono text-lg font-semibold tabular-nums text-emerald-700 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.date}
              </label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {t.notes}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.notes}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="flex items-center gap-3 pt-2">
            {initial && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(initial.id)}
                aria-label={t.deleteEntry}
                className="flex min-h-[48px] w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className={`min-h-[48px] flex-1 rounded-xl px-4 text-sm font-semibold text-white transition-colors ${
                isCredit
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
