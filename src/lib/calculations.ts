import { Transaction, MonthlyBalance, SplitType } from '../types/transaction';

/**
 * Calculate the amount attributed to person A for a transaction
 */
export const getPersonAAmount = (transaction: Transaction): number => {
  const amount = transaction.amountBRL ?? transaction.amount;
  switch (transaction.splitType) {
    case 'person_a': return amount;
    case 'person_b': return 0;
    case 'equal': return amount / 2;
    case 'custom': return amount * (transaction.splitPercentageA / 100);
  }
};

/**
 * Calculate the amount attributed to person B for a transaction
 */
export const getPersonBAmount = (transaction: Transaction): number => {
  const amount = transaction.amountBRL ?? transaction.amount;
  switch (transaction.splitType) {
    case 'person_a': return 0;
    case 'person_b': return amount;
    case 'equal': return amount / 2;
    case 'custom': return amount * (transaction.splitPercentageB / 100);
  }
};

/**
 * Get default split percentages
 */
export const getSplitDefaults = (splitType: SplitType): { a: number; b: number } => {
  switch (splitType) {
    case 'person_a': return { a: 100, b: 0 };
    case 'person_b': return { a: 0, b: 100 };
    case 'equal': return { a: 50, b: 50 };
    case 'custom': return { a: 50, b: 50 };
  }
};

/**
 * Calculate monthly balance from a list of transactions
 */
export const calculateMonthlyBalance = (transactions: Transaction[]): MonthlyBalance => {
  const result: MonthlyBalance = {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    personAExpense: 0,
    personBExpense: 0,
    personAIncome: 0,
    personBIncome: 0,
    personABalance: 0,
    personBBalance: 0,
  };

  for (const t of transactions) {
    const amountBRL = t.amountBRL ?? t.amount;
    const amountA = getPersonAAmount(t);
    const amountB = getPersonBAmount(t);

    if (t.type === 'expense') {
      result.totalExpense += amountBRL;
      result.personAExpense += amountA;
      result.personBExpense += amountB;
    } else {
      result.totalIncome += amountBRL;
      result.personAIncome += amountA;
      result.personBIncome += amountB;
    }
  }

  result.balance = result.totalIncome - result.totalExpense;
  result.personABalance = result.personAIncome - result.personAExpense;
  result.personBBalance = result.personBIncome - result.personBExpense;

  return result;
};

/**
 * Get transactions for current month
 */
export const getCurrentMonthTransactions = (transactions: Transaction[]): Transaction[] => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  return transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
};

/**
 * Group transactions by date (for list display)
 */
export const groupTransactionsByDate = (
  transactions: Transaction[]
): Record<string, Transaction[]> => {
  return transactions.reduce<Record<string, Transaction[]>>((acc, t) => {
    const key = t.date.slice(0, 10); // YYYY-MM-DD
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});
};

/**
 * Get spending by category for a list of expense transactions
 */
export const getSpendingByCategory = (
  transactions: Transaction[]
): Record<string, number> => {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce<Record<string, number>>((acc, t) => {
      const amount = t.amountBRL ?? t.amount;
      acc[t.categoryId] = (acc[t.categoryId] ?? 0) + amount;
      return acc;
    }, {});
};

/**
 * Generate a unique ID
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
