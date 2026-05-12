import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { Colors, ColorTheme } from '../constants/colors';
import { useSettingsStore } from '../store/useSettingsStore';

interface ThemeContextValue {
  theme: ColorTheme;
  isDark: boolean;
  colors: typeof Colors;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: Colors.light,
  isDark: false,
  colors: Colors,
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const systemScheme = useColorScheme();
  const { settings } = useSettingsStore();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (settings.theme === 'dark') setIsDark(true);
    else if (settings.theme === 'light') setIsDark(false);
    else setIsDark(systemScheme === 'dark');
  }, [settings.theme, systemScheme]);

  const theme = isDark ? Colors.dark : Colors.light;

  return (
    <ThemeContext.Provider value={{ theme, isDark, colors: Colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);
