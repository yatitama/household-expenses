export type TransactionType = 'income' | 'expense';

export interface Member {
  id: string;
  name: string;
  role: string; // 夫, 妻, 子ども etc.
}

export interface Account {
  id: string;
  name: string;
  memberId: string; // 'shared' for shared accounts
  balance: number;
  unsettledAmount: number;
  type: 'cash' | 'bank' | 'credit' | 'savings' | 'emoney';
  order: number;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  order: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'credit' | 'debit' | 'emoney' | 'other';
  linkedAccountId?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  paymentMethodId?: string;
  accountId?: string;
  date: string; // ISO date string YYYY-MM-DD
  memo: string;
  createdAt: string;
}

export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  paymentMethodId?: string;
  accountId?: string;
  dayOfMonth: number;
  memo: string;
  enabled: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  startDate: string; // YYYY-MM
  endDate: string;   // YYYY-MM
}

export interface Template {
  id: string;
  name: string;
  type: TransactionType;
  amount?: number;
  categoryId: string;
  paymentMethodId?: string;
  order: number;
}

export interface AppData {
  members: Member[];
  accounts: Account[];
  categories: Category[];
  paymentMethods: PaymentMethod[];
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
  savingsGoals: SavingsGoal[];
  templates: Template[];
}
