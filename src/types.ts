export type Language = 'en' | 'am' | 'aa';

export type Unit = 'kg' | 'liter' | 'gram' | 'piece';

export type TransactionType = 'credit' | 'payment';

export type AppTab = 'home' | 'reports' | 'settings';

export type AppMode = 'locked' | 'shopkeeper' | 'customer';

export interface ShopProfile {
  id: string;
  ownerName: string;
  shopName: string;
  phone: string;
  email: string;
  pinHash: string;
  language: Language;
  updatedAt: number;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  phone: string;
  notes: string;
  totalCredit: number;
  totalPaid: number;
  remainingBalance: number;
  createdAt: number;
  updatedAt: number;
}

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  itemName: string;
  quantity: number;
  unit: Unit;
  unitPrice: number;
  amount: number;
  note: string;
  createdAt: number;
}

export interface MonthlyClosing {
  id: string;
  monthKey: string; // YYYY-MM
  totalCredit: number;
  totalPayments: number;
  netChange: number;
  outstandingAtClose: number;
  transactionCount: number;
  customerCount: number;
  closedAt: number;
}

export interface LedgerBackup {
  version: number;
  exportedAt: number;
  shop: ShopProfile;
  customers: Customer[];
  transactions: Transaction[];
  closings: MonthlyClosing[];
}
