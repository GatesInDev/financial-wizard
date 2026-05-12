export type GoalPriority = 'low' | 'medium' | 'high' | 'dream';

export interface Goal {
  id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  currency: 'BRL' | 'USD';
  icon: string;
  color: string;
  priority: GoalPriority;
  deadline?: string; // ISO date string
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}
