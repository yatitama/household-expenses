import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  AppData, Member, Account, Category, PaymentMethod,
  Transaction, RecurringTransaction, SavingsGoal, Template, TransactionType,
} from '../types';

const STORAGE_KEY = '@household_expenses';

const DEFAULT_CATEGORIES: Category[] = [
  // 支出カテゴリ
  { id: 'cat_e1', name: '食費', type: 'expense', color: '#FF6B6B', order: 0 },
  { id: 'cat_e2', name: '交通費', type: 'expense', color: '#4ECDC4', order: 1 },
  { id: 'cat_e3', name: '光熱費', type: 'expense', color: '#45B7D1', order: 2 },
  { id: 'cat_e4', name: '住居費', type: 'expense', color: '#96CEB4', order: 3 },
  { id: 'cat_e5', name: '通信費', type: 'expense', color: '#FFEAA7', order: 4 },
  { id: 'cat_e6', name: '医療費', type: 'expense', color: '#DDA0DD', order: 5 },
  { id: 'cat_e7', name: '教育費', type: 'expense', color: '#98D8C8', order: 6 },
  { id: 'cat_e8', name: '娯楽費', type: 'expense', color: '#F7DC6F', order: 7 },
  { id: 'cat_e9', name: '衣服費', type: 'expense', color: '#BB8FCE', order: 8 },
  { id: 'cat_e10', name: '日用品', type: 'expense', color: '#85C1E9', order: 9 },
  { id: 'cat_e11', name: 'その他', type: 'expense', color: '#AEB6BF', order: 10 },
  // 収入カテゴリ
  { id: 'cat_i1', name: '給与', type: 'income', color: '#2ECC71', order: 0 },
  { id: 'cat_i2', name: '賞与', type: 'income', color: '#27AE60', order: 1 },
  { id: 'cat_i3', name: '副業', type: 'income', color: '#1ABC9C', order: 2 },
  { id: 'cat_i4', name: '投資', type: 'income', color: '#3498DB', order: 3 },
  { id: 'cat_i5', name: '年金', type: 'income', color: '#9B59B6', order: 4 },
  { id: 'cat_i6', name: '児童手当', type: 'income', color: '#E74C3C', order: 5 },
  { id: 'cat_i7', name: '贈与', type: 'income', color: '#F39C12', order: 6 },
  { id: 'cat_i8', name: '還付金', type: 'income', color: '#1E8449', order: 7 },
  { id: 'cat_i9', name: '売却益', type: 'income', color: '#2980B9', order: 8 },
  { id: 'cat_i10', name: '雑収入', type: 'income', color: '#8E44AD', order: 9 },
  { id: 'cat_i11', name: 'その他', type: 'income', color: '#95A5A6', order: 10 },
];

const DEFAULT_TEMPLATES: Template[] = [
  { id: 'tpl_1', name: '朝食', type: 'expense', categoryId: 'cat_e1', order: 0 },
  { id: 'tpl_2', name: '昼食', type: 'expense', categoryId: 'cat_e1', order: 1 },
  { id: 'tpl_3', name: '夕食', type: 'expense', categoryId: 'cat_e1', order: 2 },
  { id: 'tpl_4', name: 'カフェ', type: 'expense', categoryId: 'cat_e1', order: 3 },
  { id: 'tpl_5', name: 'ガソリン', type: 'expense', categoryId: 'cat_e2', order: 4 },
  { id: 'tpl_6', name: '薬', type: 'expense', categoryId: 'cat_e6', order: 5 },
  { id: 'tpl_7', name: '本', type: 'expense', categoryId: 'cat_e8', order: 6 },
  { id: 'tpl_8', name: '服', type: 'expense', categoryId: 'cat_e9', order: 7 },
];

function getDefaultData(): AppData {
  return {
    members: [],
    accounts: [],
    categories: [...DEFAULT_CATEGORIES],
    paymentMethods: [],
    transactions: [],
    recurringTransactions: [],
    savingsGoals: [],
    templates: [...DEFAULT_TEMPLATES],
  };
}

export async function loadAllData(): Promise<AppData> {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  if (!json) return getDefaultData();
  return JSON.parse(json) as AppData;
}

export async function saveAllData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Generic CRUD helpers
type CollectionKey = keyof AppData;

async function addItem<K extends CollectionKey>(
  key: K,
  item: Omit<AppData[K][number], 'id'>,
): Promise<AppData[K][number]> {
  const data = await loadAllData();
  const newItem = { ...item, id: generateId() } as AppData[K][number];
  (data[key] as AppData[K][number][]).push(newItem);
  await saveAllData(data);
  return newItem;
}

async function updateItem<K extends CollectionKey>(
  key: K,
  id: string,
  updates: Partial<AppData[K][number]>,
): Promise<void> {
  const data = await loadAllData();
  const arr = data[key] as Array<{ id: string }>;
  const idx = arr.findIndex((item) => item.id === id);
  if (idx >= 0) {
    arr[idx] = { ...arr[idx], ...updates };
    await saveAllData(data);
  }
}

async function deleteItem<K extends CollectionKey>(
  key: K,
  id: string,
): Promise<void> {
  const data = await loadAllData();
  (data[key] as Array<{ id: string }>) = (data[key] as Array<{ id: string }>).filter(
    (item) => item.id !== id,
  );
  await saveAllData(data);
}

// Members
export const addMember = (m: Omit<Member, 'id'>) => addItem('members', m);
export const updateMember = (id: string, u: Partial<Member>) => updateItem('members', id, u);
export const deleteMember = (id: string) => deleteItem('members', id);

// Accounts
export const addAccount = (a: Omit<Account, 'id'>) => addItem('accounts', a);
export const updateAccount = (id: string, u: Partial<Account>) => updateItem('accounts', id, u);
export const deleteAccount = (id: string) => deleteItem('accounts', id);

// Categories
export const addCategory = (c: Omit<Category, 'id'>) => addItem('categories', c);
export const updateCategory = (id: string, u: Partial<Category>) => updateItem('categories', id, u);
export const deleteCategory = (id: string) => deleteItem('categories', id);

// Payment Methods
export const addPaymentMethod = (p: Omit<PaymentMethod, 'id'>) => addItem('paymentMethods', p);
export const updatePaymentMethod = (id: string, u: Partial<PaymentMethod>) => updateItem('paymentMethods', id, u);
export const deletePaymentMethod = (id: string) => deleteItem('paymentMethods', id);

// Transactions
export const addTransaction = (t: Omit<Transaction, 'id'>) => addItem('transactions', t);
export const updateTransaction = (id: string, u: Partial<Transaction>) => updateItem('transactions', id, u);
export const deleteTransaction = (id: string) => deleteItem('transactions', id);

// Recurring Transactions
export const addRecurringTransaction = (r: Omit<RecurringTransaction, 'id'>) => addItem('recurringTransactions', r);
export const updateRecurringTransaction = (id: string, u: Partial<RecurringTransaction>) => updateItem('recurringTransactions', id, u);
export const deleteRecurringTransaction = (id: string) => deleteItem('recurringTransactions', id);

// Savings Goals
export const addSavingsGoal = (s: Omit<SavingsGoal, 'id'>) => addItem('savingsGoals', s);
export const updateSavingsGoal = (id: string, u: Partial<SavingsGoal>) => updateItem('savingsGoals', id, u);
export const deleteSavingsGoal = (id: string) => deleteItem('savingsGoals', id);

// Templates
export const addTemplate = (t: Omit<Template, 'id'>) => addItem('templates', t);
export const updateTemplate = (id: string, u: Partial<Template>) => updateItem('templates', id, u);
export const deleteTemplate = (id: string) => deleteItem('templates', id);

// Data management
export async function exportData(): Promise<string> {
  const data = await loadAllData();
  return JSON.stringify(data, null, 2);
}

export async function importData(json: string): Promise<void> {
  const data = JSON.parse(json) as AppData;
  await saveAllData(data);
}

export async function resetAllData(): Promise<void> {
  await saveAllData(getDefaultData());
}
