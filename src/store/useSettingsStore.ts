import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings } from '../types/user';
import { triggerWidgetUpdate } from '../widget/WidgetTaskHandler';

const DEFAULT_SETTINGS: AppSettings = {
  defaultCurrency: 'BRL',
  usdToBrlRate: 5.7,
  isUsdRateAuto: true,
  theme: 'system',
  hasCompletedOnboarding: false,
  personA: {
    id: 'person_a',
    name: 'Pessoa A',
    avatarColor: '#6366F1',
    avatarEmoji: '😊',
  },
  personB: {
    id: 'person_b',
    name: 'Pessoa B',
    avatarColor: '#EC4899',
    avatarEmoji: '🥰',
  },
  notificationsEnabled: true,
};

interface SettingsState {
  settings: AppSettings;
  isLoading: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (data: Partial<AppSettings>) => Promise<void>;
  completeOnboarding: (personAName: string, personBName: string) => Promise<void>;
  fetchUsdRate: () => Promise<void>;
}

const STORAGE_KEY = '@financial_wizard:settings';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoading: true,

  loadSettings: async () => {
    set({ isLoading: true });
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      const newSettings = { ...DEFAULT_SETTINGS, ...saved };
      set({ settings: newSettings });

      if (newSettings.isUsdRateAuto) {
        get().fetchUsdRate();
      }
    } catch (e) {
      console.error('Failed to load settings', e);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchUsdRate: async () => {
    try {
      const response = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL');
      const data = await response.json();
      if (data?.USDBRL?.bid) {
        const rate = parseFloat(data.USDBRL.bid);
        if (!isNaN(rate) && rate > 0) {
          const updated = { ...get().settings, usdToBrlRate: rate };
          set({ settings: updated });
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
      }
    } catch (e) {
      console.error('Failed to fetch USD rate', e);
    }
  },

  updateSettings: async (data) => {
    const updated = { ...get().settings, ...data };
    set({ settings: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    triggerWidgetUpdate();
  },

  completeOnboarding: async (personAName, personBName) => {
    const updated: AppSettings = {
      ...get().settings,
      hasCompletedOnboarding: true,
      personA: { ...get().settings.personA, name: personAName },
      personB: { ...get().settings.personB, name: personBName },
    };
    set({ settings: updated });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    triggerWidgetUpdate();
  },
}));
