import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { useSettingsStore } from '../src/store/useSettingsStore';

function RootNavigator() {
  const router = useRouter();
  const segments = useSegments();
  const { settings, isLoading } = useSettingsStore();
  const { isDark } = useTheme();

  useEffect(() => {
    if (isLoading) return;
    const inOnboarding = segments[0] === 'onboarding';
    if (!settings.hasCompletedOnboarding && !inOnboarding) {
      router.replace('/onboarding');
    } else if (settings.hasCompletedOnboarding && inOnboarding) {
      router.replace('/(tabs)');
    }
  }, [settings.hasCompletedOnboarding, isLoading, segments]);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="add"
          options={{
            presentation: 'transparentModal',
            animation: 'fade',
          }}
        />
      </Stack>
    </>
  );
}

function AppLoader() {
  const { loadSettings } = useSettingsStore();

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppLoader />
    </GestureHandlerRootView>
  );
}
