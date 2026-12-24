import {Dictionary} from '../i18n';
import {Customer, ShopProfile, Transaction} from '../types';

export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestamp));
}

export function formatMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(y, m - 1, 1));
}

export function formatShortMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
  }).format(new Date(y, m - 1, 1));
}

export function toInputDateValue(timestamp: number): string {
  const d = new Date(timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromInputDateValue(value: string): number {
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return Date.now();
  const now = new Date();
  return new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds()).getTime();
}

export function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('251')) return digits;
  if (digits.startsWith('0') && digits.length === 10) {
    return `251${digits.slice(1)}`;
  }
  return digits;
}

export function buildStatementText(
  shop: ShopProfile,
  customer: Customer,
  transactions: Transaction[],
  t: Dictionary,
): string {
  const lines: string[] = [
    `${t.appName} — ${shop.shopName}`,
    `${t.customer}: ${customer.name} (${customer.code})`,
    `${t.phoneNumber}: ${customer.phone || '-'}`,
    '-------------------------',
    `${t.totalCredit}: ${formatAmount(customer.totalCredit)} ${t.currencyShort}`,
    `${t.totalPaid}: ${formatAmount(customer.totalPaid)} ${t.currencyShort}`,
    `${t.remainingBalance}: ${formatAmount(customer.remainingBalance)} ${t.currencyShort}`,
    '-------------------------',
  ];

  const recent = [...transactions].sort((a, b) => b.createdAt - a.createdAt).slice(0, 10);
  if (recent.length > 0) {
    lines.push(`${t.history}:`);
    for (const tx of recent) {
      const sign = tx.type === 'credit' ? '+' : '-';
      const label =
        tx.type === 'credit'
          ? `${tx.itemName} (${tx.quantity} ${t.unitLabels[tx.unit]})`
          : t.payment;
      lines.push(
        `${formatDate(tx.createdAt)} | ${label}: ${sign}${formatAmount(tx.amount)} ${t.currencyShort}`,
      );
    }
    lines.push('-------------------------');
  }
  lines.push(`${shop.ownerName} · ${shop.phone}`);
  return lines.join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], {type: mimeType});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildCsvReport(
  customers: Customer[],
  transactions: Transaction[],
  monthKey: string,
): string {
  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const rows: string[] = [
    ['Date', 'Customer Code', 'Customer Name', 'Phone', 'Type', 'Item', 'Qty', 'Unit', 'Unit Price', 'Amount (Birr)', 'Note'].join(','),
  ];
  const filtered = transactions
    .filter((tx) => formatMonthKey(new Date(tx.createdAt)) === monthKey)
    .sort((a, b) => b.createdAt - a.createdAt);

  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  for (const tx of filtered) {
    const c = customerMap.get(tx.customerId);
    rows.push(
      [
        escape(formatDate(tx.createdAt)),
        escape(c?.code ?? ''),
        escape(c?.name ?? ''),
        escape(c?.phone ?? ''),
        escape(tx.type),
        escape(tx.itemName || (tx.type === 'payment' ? 'Payment' : '')),
        escape(tx.quantity),
        escape(tx.unit),
        escape(tx.unitPrice),
        escape(tx.amount),
        escape(tx.note),
      ].join(','),
    );
  }
  return rows.join('\n');
}

export function getLastSixMonthKeys(anchorMonthKey: string): string[] {
  const [y, m] = anchorMonthKey.split('-').map(Number);
  const keys: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    keys.push(formatMonthKey(d));
  }
  return keys;
}
