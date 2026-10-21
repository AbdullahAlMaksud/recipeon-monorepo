import {
  HindSiliguri_400Regular,
  HindSiliguri_500Medium,
  HindSiliguri_600SemiBold,
  HindSiliguri_700Bold,
} from '@expo-google-fonts/hind-siliguri';
import {
  AnekBangla_400Regular,
  AnekBangla_500Medium,
  AnekBangla_600SemiBold,
  AnekBangla_700Bold,
} from '@expo-google-fonts/anek-bangla';
import {
  BalooDa2_400Regular,
  BalooDa2_500Medium,
  BalooDa2_600SemiBold,
  BalooDa2_700Bold,
} from '@expo-google-fonts/baloo-da-2';
import {
  NotoSerifBengali_400Regular,
  NotoSerifBengali_500Medium,
  NotoSerifBengali_600SemiBold,
  NotoSerifBengali_700Bold,
} from '@expo-google-fonts/noto-serif-bengali';
import { Galada_400Regular } from '@expo-google-fonts/galada';
import {
  Mina_400Regular,
  Mina_700Bold,
} from '@expo-google-fonts/mina';
import { Platform, StatusBar as RNStatusBar, useColorScheme } from 'react-native';
import { useFonts } from 'expo-font';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UnistylesRuntime, useUnistyles } from 'react-native-unistyles';

import { AnimatedSplashScreen } from '@/components/splash-screen';
import { initializeLanguage } from '@/lib/i18n';
import { applyFontPreset, applyThemePreference, useSettings } from '@/store/settings';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const systemColorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    HindSiliguri_400Regular,
    HindSiliguri_500Medium,
    HindSiliguri_600SemiBold,
    HindSiliguri_700Bold,
    AnekBangla_400Regular,
    AnekBangla_500Medium,
    AnekBangla_600SemiBold,
    AnekBangla_700Bold,
    BalooDa2_400Regular,
    BalooDa2_500Medium,
    BalooDa2_600SemiBold,
    BalooDa2_700Bold,
    NotoSerifBengali_400Regular,
    NotoSerifBengali_500Medium,
    NotoSerifBengali_600SemiBold,
    NotoSerifBengali_700Bold,
    Galada_400Regular,
    Mina_400Regular,
    Mina_700Bold,
  });

  const [splashFinished, setSplashFinished] = useState(false);

  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    initializeLanguage();
  }, []);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  const themePreference = useSettings((s) => s.themePreference);
  const fontPreset = useSettings((s) => s.fontPreset);

  const isDark =
    themePreference === 'system'
      ? (theme.isDark ?? systemColorScheme === 'dark')
      : themePreference === 'dark';

  useEffect(() => {
    applyThemePreference(themePreference);
  }, [themePreference]);

  useEffect(() => {
    if (ready) {
      applyFontPreset(fontPreset);
    }
  }, [fontPreset, ready]);

  useEffect(() => {
    // Ensure Android system navigation bar & root view background color matches theme
    UnistylesRuntime.setImmersiveMode(false);
    UnistylesRuntime.navigationBar.setHidden(false);
    UnistylesRuntime.setRootViewBackgroundColor(theme.colors.background);

    if (Platform.OS === 'android' && 'setBackgroundColor' in RNStatusBar) {
      (RNStatusBar as any).setBackgroundColor(theme.colors.background, true);
    }
  }, [theme.colors.background, isDark]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar
        key={`status-bar-${isDark ? 'dark' : 'light'}`}
        style={isDark ? 'light' : 'dark'}
        animated
      />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: theme.colors.text,
          headerStyle: { backgroundColor: theme.colors.background },
          headerTitleStyle: { fontFamily: theme.fonts.bold, color: theme.colors.text },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: theme.colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="results" options={{ title: t('results.screenTitle') }} />
        <Stack.Screen name="recipe/[id]" options={{ title: '' }} />
      </Stack>
      {!splashFinished && (
        <AnimatedSplashScreen
          isReady={ready}
          onFinish={() => setSplashFinished(true)}
        />
      )}
    </QueryClientProvider>
  );
}
