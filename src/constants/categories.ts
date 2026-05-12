import * as LucideIcons from 'lucide-react-native';

export type CategoryType = 'expense' | 'income' | 'both';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  isCustom?: boolean;
}

export const DEFAULT_CATEGORIES: Category[] = [
  // Expenses
  { id: 'food', name: 'Alimentação', icon: 'Utensils', color: '#F97316', type: 'expense' },
  { id: 'home', name: 'Moradia', icon: 'Home', color: '#8B5CF6', type: 'expense' },
  { id: 'transport', name: 'Transporte', icon: 'Car', color: '#3B82F6', type: 'expense' },
  { id: 'health', name: 'Saúde', icon: 'HeartPulse', color: '#EF4444', type: 'expense' },
  { id: 'leisure', name: 'Lazer', icon: 'Gamepad2', color: '#EC4899', type: 'expense' },
  { id: 'shopping', name: 'ShoppingCart', icon: 'ShoppingCart', color: '#F59E0B', type: 'expense' },
  { id: 'education', name: 'Educação', icon: 'GraduationCap', color: '#06B6D4', type: 'expense' },
  { id: 'finance', name: 'Financeiro', icon: 'CreditCard', color: '#6366F1', type: 'expense' },
  { id: 'travel', name: 'Viagem', icon: 'Plane', color: '#10B981', type: 'expense' },
  { id: 'subscriptions', name: 'Assinaturas', icon: 'Smartphone', color: '#8B5CF6', type: 'expense' },
  { id: 'pets', name: 'Pets', icon: 'PawPrint', color: '#D97706', type: 'expense' },
  { id: 'beauty', name: 'Beleza', icon: 'Sparkles', color: '#DB2777', type: 'expense' },
  { id: 'gifts', name: 'Presentes', icon: 'Gift', color: '#7C3AED', type: 'expense' },
  { id: 'other_expense', name: 'Outros', icon: 'Paperclip', color: '#64748B', type: 'expense' },

  // Income
  { id: 'salary', name: 'Salário', icon: 'Coins', color: '#10B981', type: 'income' },
  { id: 'freelance', name: 'Freelance', icon: 'Laptop', color: '#3B82F6', type: 'income' },
  { id: 'investment', name: 'Investimentos', icon: 'TrendingUp', color: '#6366F1', type: 'income' },
  { id: 'bonus', name: 'Bônus', icon: 'Target', color: '#F59E0B', type: 'income' },
  { id: 'gift_income', name: 'Presente', icon: 'Gift', color: '#EC4899', type: 'income' },
  { id: 'other_income', name: 'Outros', icon: 'Wallet', color: '#64748B', type: 'income' },
];

export const getCategoryById = (id: string): Category | undefined =>
  DEFAULT_CATEGORIES.find((c) => c.id === id);

export const getExpenseCategories = () =>
  DEFAULT_CATEGORIES.filter((c) => c.type === 'expense' || c.type === 'both');

export const getIncomeCategories = () =>
  DEFAULT_CATEGORIES.filter((c) => c.type === 'income' || c.type === 'both');

export const getCategoryIcon = (iconName: string) => {
  const Icon = (LucideIcons as any)[iconName];
  return Icon || LucideIcons.CircleHelp;
};
