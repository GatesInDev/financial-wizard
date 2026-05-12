export type TransactionType = 'expense' | 'income';
export type SplitType = 'person_a' | 'person_b' | 'equal' | 'custom';
export type Currency = 'BRL' | 'USD';

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  amountBRL?: number; // converted amount if USD
  type: TransactionType;
  categoryId: string;
  description?: string;
  date: string; // ISO string
  splitType: SplitType;
  splitPercentageA: number; // 0-100
  splitPercentageB: number; // 0-100
  isRecurring?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyBalance {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  personAExpense: number;
  personBExpense: number;
  personAIncome: number;
  personBIncome: number;
  personABalance: number;
  personBBalance: number;
}
