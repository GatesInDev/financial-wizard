import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal } from '../types/goal';
import { generateId } from '../lib/calculations';

interface GoalState {
  goals: Goal[];
  isLoading: boolean;
  loadGoals: () => Promise<void>;
  addGoal: (data: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateGoal: (id: string, data: Partial<Goal>) => Promise<void>;
  addContribution: (id: string, amount: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

const STORAGE_KEY = '@financial_wizard:goals';

export const useGoalStore = create<GoalState>((set, get) => ({
  goals: [],
  isLoading: false,

  loadGoals: async () => {
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const goals: Goal[] = raw ? JSON.parse(raw) : [];
      set({ goals });
    } catch (e) {
      console.error('Failed to load goals', e);
    } finally {
      set({ isLoading: false });
    }
  },

  addGoal: async (data) => {
    const now = new Date().toISOString();
    const goal: Goal = { ...data, id: generateId(), createdAt: now, updatedAt: now };
    const updated = [goal, ...get().goals];
    set({ goals: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  updateGoal: async (id, data) => {
    const updated = get().goals.map((g) =>
      g.id === id ? { ...g, ...data, updatedAt: new Date().toISOString() } : g
    );
    set({ goals: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  addContribution: async (id, amount) => {
    const goal = get().goals.find((g) => g.id === id);
    if (!goal) return;
    const newAmount = Math.min(goal.currentAmount + amount, goal.targetAmount);
    const isCompleted = newAmount >= goal.targetAmount;
    await get().updateGoal(id, { currentAmount: newAmount, isCompleted });
  },

  deleteGoal: async (id) => {
    const updated = get().goals.filter((g) => g.id !== id);
    set({ goals: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },
}));
