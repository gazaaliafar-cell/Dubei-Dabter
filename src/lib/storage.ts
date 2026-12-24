import {
  Customer,
  LedgerBackup,
  MonthlyClosing,
  ShopProfile,
  Transaction,
} from '../types';

const DB_NAME = 'dubie_debter_db';
const DB_VERSION = 1;
const STORAGE_FALLBACK_KEY = 'dubie_debter_state_v1';
const RATING_KEY = 'dubie_debter_rating_v1';

export interface LedgerState {
  shop: ShopProfile;
  customers: Customer[];
  transactions: Transaction[];
  closings: MonthlyClosing[];
}

export async function hashPin(pin: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`dubie_debter_salt_v1:${pin}`);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Simple fallback if SubtleCrypto unavailable in insecure context
  let h = 5381;
  const s = `dubie_debter_salt_v1:${pin}`;
  for (let i = 0; i < s.length; i++) {
    h = (h * 33) ^ s.charCodeAt(i);
  }
  return `fb_${(h >>> 0).toString(16)}`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateCustomerCode(existing: Customer[]): string {
  const maxNum = existing.reduce((max, c) => {
    const match = c.code.match(/(\d+)$/);
    const n = match ? parseInt(match[1], 10) : 0;
    return Math.max(max, n);
  }, 100);
  return `C-${maxNum + 1}`;
}

export async function createDefaultShop(): Promise<ShopProfile> {
  return {
    id: 'default_shop',
    ownerName: 'Gazali Yasin Darsa',
    shopName: 'Dubie Debter',
    phone: '0910002291',
    email: 'gazaaliafar@gmail.com',
    pinHash: await hashPin('1234'),
    language: 'en',
    updatedAt: Date.now(),
  };
}

export function recomputeCustomers(
  customers: Customer[],
  transactions: Transaction[],
): Customer[] {
  const totals = new Map<string, {credit: number; paid: number}>();
  for (const tx of transactions) {
    const cur = totals.get(tx.customerId) ?? {credit: 0, paid: 0};
    if (tx.type === 'credit') {
      cur.credit += tx.amount;
    } else {
      cur.paid += tx.amount;
    }
    totals.set(tx.customerId, cur);
  }
  return customers.map((c) => {
    const t = totals.get(c.id) ?? {credit: 0, paid: 0};
    const totalCredit = roundMoney(t.credit);
    const totalPaid = roundMoney(t.paid);
    return {
      ...c,
      totalCredit,
      totalPaid,
      remainingBalance: roundMoney(totalCredit - totalPaid),
    };
  });
}

export function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('state')) {
          db.createObjectStore('state');
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadLedgerState(): Promise<LedgerState> {
  let state: LedgerState | null = null;

  const db = await openDB();
  if (db) {
    state = await new Promise<LedgerState | null>((resolve) => {
      try {
        const tx = db.transaction('state', 'readonly');
        const store = tx.objectStore('state');
        const req = store.get('root');
        req.onsuccess = () => resolve((req.result as LedgerState) || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    db.close();
  }

  if (!state) {
    try {
      const raw = localStorage.getItem(STORAGE_FALLBACK_KEY);
      if (raw) {
        state = JSON.parse(raw) as LedgerState;
      }
    } catch {
      state = null;
    }
  }

  if (!state || !state.shop) {
    const defaultShop = await createDefaultShop();
    const fresh: LedgerState = {
      shop: defaultShop,
      customers: [],
      transactions: [],
      closings: [],
    };
    await saveLedgerState(fresh);
    return fresh;
  }

  const normalizedCustomers = recomputeCustomers(
    state.customers || [],
    state.transactions || [],
  );

  return {
    shop: state.shop,
    customers: normalizedCustomers,
    transactions: state.transactions || [],
    closings: state.closings || [],
  };
}

export async function saveLedgerState(state: LedgerState): Promise<void> {
  try {
    localStorage.setItem(STORAGE_FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors on fallback mirror
  }

  const db = await openDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      store.put(state, 'root');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}

export function buildBackupJson(state: LedgerState): string {
  const backup: LedgerBackup = {
    version: 1,
    exportedAt: Date.now(),
    shop: state.shop,
    customers: state.customers,
    transactions: state.transactions,
    closings: state.closings,
  };
  return JSON.stringify(backup, null, 2);
}

export function parseBackupJson(raw: string): LedgerState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<LedgerBackup>;
    if (
      !parsed ||
      !parsed.shop ||
      !Array.isArray(parsed.customers) ||
      !Array.isArray(parsed.transactions)
    ) {
      return null;
    }
    const transactions = parsed.transactions;
    const customers = recomputeCustomers(parsed.customers, transactions);
    return {
      shop: parsed.shop,
      customers,
      transactions,
      closings: Array.isArray(parsed.closings) ? parsed.closings : [],
    };
  } catch {
    return null;
  }
}

export function createSampleData(): {
  customers: Customer[];
  transactions: Transaction[];
} {
  const now = Date.now();
  const day = 86_400_000;

  const customers: Customer[] = [
    {
      id: 'sample_c1',
      code: 'C-101',
      name: 'Ahmed Mohammed',
      phone: '0911223344',
      notes: 'Regular weekly groceries',
      totalCredit: 0,
      totalPaid: 0,
      remainingBalance: 0,
      createdAt: now - 35 * day,
      updatedAt: now - 2 * day,
    },
    {
      id: 'sample_c2',
      code: 'C-102',
      name: 'Fatima Hassan',
      phone: '0922334455',
      notes: 'Cafe supplies account',
      totalCredit: 0,
      totalPaid: 0,
      remainingBalance: 0,
      createdAt: now - 28 * day,
      updatedAt: now - 1 * day,
    },
    {
      id: 'sample_c3',
      code: 'C-103',
      name: 'Kebede Tadesse',
      phone: '0933445566',
      notes: 'Settles end of month',
      totalCredit: 0,
      totalPaid: 0,
      remainingBalance: 0,
      createdAt: now - 20 * day,
      updatedAt: now - 4 * day,
    },
    {
      id: 'sample_c4',
      code: 'C-104',
      name: 'Halima Ali',
      phone: '0944556677',
      notes: 'Household items',
      totalCredit: 0,
      totalPaid: 0,
      remainingBalance: 0,
      createdAt: now - 18 * day,
      updatedAt: now - 3 * day,
    },
  ];

  const transactions: Transaction[] = [
    {
      id: 'sample_t1',
      customerId: 'sample_c1',
      type: 'credit',
      itemName: 'Teff Flour',
      quantity: 5,
      unit: 'kg',
      unitPrice: 140,
      amount: 700,
      note: '',
      createdAt: now - 32 * day,
    },
    {
      id: 'sample_t2',
      customerId: 'sample_c1',
      type: 'payment',
      itemName: '',
      quantity: 1,
      unit: 'piece',
      unitPrice: 400,
      amount: 400,
      note: 'Partial cash payment',
      createdAt: now - 12 * day,
    },
    {
      id: 'sample_t3',
      customerId: 'sample_c1',
      type: 'credit',
      itemName: 'Cooking Oil',
      quantity: 2,
      unit: 'liter',
      unitPrice: 280,
      amount: 560,
      note: '',
      createdAt: now - 2 * day,
    },
    {
      id: 'sample_t4',
      customerId: 'sample_c2',
      type: 'credit',
      itemName: 'Sugar',
      quantity: 3,
      unit: 'kg',
      unitPrice: 110,
      amount: 330,
      note: '',
      createdAt: now - 16 * day,
    },
    {
      id: 'sample_t5',
      customerId: 'sample_c2',
      type: 'credit',
      itemName: 'Coffee Beans',
      quantity: 500,
      unit: 'gram',
      unitPrice: 0.7,
      amount: 350,
      note: 'Roasted pack',
      createdAt: now - 5 * day,
    },
    {
      id: 'sample_t6',
      customerId: 'sample_c2',
      type: 'payment',
      itemName: '',
      quantity: 1,
      unit: 'piece',
      unitPrice: 680,
      amount: 680,
      note: 'Paid in full',
      createdAt: now - 1 * day,
    },
    {
      id: 'sample_t7',
      customerId: 'sample_c3',
      type: 'credit',
      itemName: 'Pasta Packs',
      quantity: 6,
      unit: 'piece',
      unitPrice: 65,
      amount: 390,
      note: '',
      createdAt: now - 14 * day,
    },
    {
      id: 'sample_t8',
      customerId: 'sample_c3',
      type: 'credit',
      itemName: 'Wheat Flour',
      quantity: 10,
      unit: 'kg',
      unitPrice: 95,
      amount: 950,
      note: '',
      createdAt: now - 4 * day,
    },
    {
      id: 'sample_t9',
      customerId: 'sample_c4',
      type: 'credit',
      itemName: 'Soap Bars',
      quantity: 4,
      unit: 'piece',
      unitPrice: 45,
      amount: 180,
      note: '',
      createdAt: now - 9 * day,
    },
    {
      id: 'sample_t10',
      customerId: 'sample_c4',
      type: 'payment',
      itemName: '',
      quantity: 1,
      unit: 'piece',
      unitPrice: 100,
      amount: 100,
      note: 'Cash deposit',
      createdAt: now - 3 * day,
    },
  ];

  return {
    customers: recomputeCustomers(customers, transactions),
    transactions,
  };
}

export function loadSavedRating(): {stars: number; comment: string} | null {
  try {
    const raw = localStorage.getItem(RATING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalRating(stars: number, comment: string): void {
  try {
    localStorage.setItem(RATING_KEY, JSON.stringify({stars, comment, savedAt: Date.now()}));
  } catch {
    // ignore
  }
}
