import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction } from '../types/transaction';
import { generateId } from '../lib/calculations';
import { triggerWidgetUpdate } from '../widget/WidgetTaskHandler';

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  loadTransactions: () => Promise<void>;
  addTransaction: (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
}

const STORAGE_KEY = '@financial_wizard:transactions';

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,

  loadTransactions: async () => {
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const transactions: Transaction[] = raw ? JSON.parse(raw) : [];
      set({ transactions });
    } catch (e) {
      console.error('Failed to load transactions', e);
    } finally {
      set({ isLoading: false });
    }
  },

  addTransaction: async (data) => {
    const now = new Date().toISOString();
    const transaction: Transaction = {
      ...data,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    const updated = [transaction, ...get().transactions];
    set({ transactions: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    triggerWidgetUpdate();
  },

  updateTransaction: async (id, data) => {
    const updated = get().transactions.map((t) =>
      t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
    );
    set({ transactions: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    triggerWidgetUpdate();
  },

  deleteTransaction: async (id) => {
    const updated = get().transactions.filter((t) => t.id !== id);
    set({ transactions: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    triggerWidgetUpdate();
  },
}));
