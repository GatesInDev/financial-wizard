export interface UserProfile {
  id: 'person_a' | 'person_b';
  name: string;
  avatarColor: string;
  avatarEmoji: string;
}

export interface AppSettings {
  defaultCurrency: 'BRL' | 'USD';
  usdToBrlRate: number; // manual exchange rate
  isUsdRateAuto: boolean; // if true, fetches automatically
  theme: 'light' | 'dark' | 'system';
  hasCompletedOnboarding: boolean;
  personA: UserProfile;
  personB: UserProfile;
  notificationsEnabled: boolean;
}
