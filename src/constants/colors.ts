export const Colors = {
  primary: '#5C7285',
  primaryLight: '#8C9EAB',
  primaryDark: '#3A4B59',

  income: '#799A82',
  incomeLight: '#A3C4AC',
  incomeDark: '#4F6B56',

  expense: '#C07A7A',
  expenseLight: '#E29C9C',
  expenseDark: '#8F5353',

  warning: '#D4A373',
  warningLight: '#E8C5A1',

  personA: '#64748B',
  personALight: '#94A3B8',
  personB: '#9CA3AF',
  personBLight: '#D1D5DB',

  shared: '#8BA3A6',
  sharedLight: '#B5C9CC',

  // Light theme
  light: {
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceSecondary: '#F4F4F5',
    border: '#E4E4E7',
    borderLight: '#F4F4F5',
    text: '#18181B',
    textSecondary: '#52525B',
    textTertiary: '#A1A1AA',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E4E4E7',
    card: '#FFFFFF',
    cardShadow: 'rgba(0, 0, 0, 0.03)',
    overlay: 'rgba(24, 24, 27, 0.3)',
    inputBackground: '#F4F4F5',
  },

  // Dark theme
  dark: {
    background: '#121212',
    surface: '#18181B',
    surfaceSecondary: '#27272A',
    border: '#3F3F46',
    borderLight: '#27272A',
    text: '#FAFAFA',
    textSecondary: '#A1A1AA',
    textTertiary: '#71717A',
    tabBar: '#18181B',
    tabBarBorder: '#3F3F46',
    card: '#18181B',
    cardShadow: 'rgba(0, 0, 0, 0.15)',
    overlay: 'rgba(0, 0, 0, 0.6)',
    inputBackground: '#27272A',
  },
} as const;

export type ColorTheme = typeof Colors.light;
