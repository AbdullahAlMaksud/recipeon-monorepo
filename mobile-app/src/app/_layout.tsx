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
import { AppState, Platform, StatusBar as RNStatusBar, useColorScheme } from 'react-native';
import { useFonts } from 'expo-font';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UnistylesRuntime, useUnistyles } from 'react-native-unistyles';

import { AnimatedSplashScreen } from '@/components/splash-screen';
import { SyncProgressModal } from '@/components/sync-progress-modal';
import { WelcomeSyncScreen } from '@/components/welcome-sync-screen';
import { getDatabase, syncMetadataRepository } from '@/db';
import { initializeLanguage } from '@/lib/i18n';
import { setDynamicImageBaseUrl, syncService, useSync } from '@/services';
import { useFavorites } from '@/store/favorites';
import { applyFontPreset, applyThemePreference, useSettings } from '@/store/settings';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutContent() {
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
  const { isBootstrapComplete, isStatusLoaded } = useSync();

  // Track initial bootstrap determination once sync metadata is loaded from local SQLite
  const isInitialSetupRef = useRef<boolean | null>(null);
  const [welcomeMounted, setWelcomeMounted] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);

  useEffect(() => {
    if (!isStatusLoaded) return;

    if (isInitialSetupRef.current === null) {
      const isFirstLaunch = !isBootstrapComplete;
      isInitialSetupRef.current = isFirstLaunch;

      if (isFirstLaunch) {
        queueMicrotask(() => {
          setWelcomeMounted(true);
          setWelcomeVisible(true);
        });
      }
    } else if (isInitialSetupRef.current === true) {
      if (isBootstrapComplete) {
        const timer = setTimeout(() => {
          setWelcomeVisible(false);
        }, 1400);
        return () => clearTimeout(timer);
      }
    }
  }, [isStatusLoaded, isBootstrapComplete]);

  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    initializeLanguage();
    // Initialize local SQLite database, configure dynamic image base, and sync
    getDatabase()
      .then(async () => {
        const meta = await syncMetadataRepository.getMetadata();
        if (meta.imageBaseUrl) {
          setDynamicImageBaseUrl(meta.imageBaseUrl);
        }
        useFavorites.getState().loadFromDatabase().catch(() => {});

        if (!meta.bootstrapComplete) {
          await syncService.sync({ force: true, full: true }).catch(() => {});
        } else {
          await syncService.checkAndRunDailySync().catch(() => {});
        }
      })
      .catch((err) => {
        if (__DEV__) {
          console.warn('[RootLayout] DB initialization warning:', err);
        }
      });
  }, []);

  useEffect(() => {
    // Check scheduled daily sync when app resumes from background
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncService.checkAndRunDailySync().catch(() => {});
      }
    });

    // Check hourly in case app stays in foreground across daily boundary
    const interval = setInterval(() => {
      syncService.checkAndRunDailySync().catch(() => {});
    }, 60 * 60 * 1000);

    return () => {
      subscription.remove();
      clearInterval(interval);
    };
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
    <>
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
      {welcomeMounted && (
        <WelcomeSyncScreen
          visible={welcomeVisible}
          onDismissed={() => setWelcomeMounted(false)}
        />
      )}
      {!splashFinished && (
        <AnimatedSplashScreen
          isReady={ready && isStatusLoaded}
          onFinish={() => setSplashFinished(true)}
        />
      )}
      {splashFinished && <SyncProgressModal />}
    </>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <RootLayoutContent />
    </QueryClientProvider>
  );
}
