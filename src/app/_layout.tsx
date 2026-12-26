import '@/i18n/polyfills';
import {
  AnekDevanagari_400Regular,
  AnekDevanagari_500Medium,
  AnekDevanagari_600SemiBold,
  useFonts,
} from '@expo-google-fonts/anek-devanagari';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '@/components/providers/language-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { Toasts } from '@/components/ui/toaster';
import { AppLock, loadKeptLogin, lock } from '@/features/auth';
import { useProductNews } from '@/features/service';
import { restoreSession, useSessionState } from '@/lib/auth/session-state';
import { watchForCrashes } from '@/lib/problems/report';
import { loadProduct } from '@/lib/product/product-state';
import { loadPreferences } from '@/lib/storage/preferences';
import { useColors, useIsNight } from '@/theme/use-colors';

void SplashScreen.preventAutoHideAsync();
watchForCrashes();

export { CrashScreen as ErrorBoundary } from '@/components/layout/crash-screen';

export default function RootLayout() {
  const isReady = useStart();
  if (!isReady) return null;
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <QueryProvider>
          <AppLock>
            <Screens />
          </AppLock>
          <Toasts />
        </QueryProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

/** The splash screen stays until the fonts, the saved choices and the session are known. */
function useStart(): boolean {
  const [hasFonts, fontError] = useFonts({
    AnekDevanagari_400Regular,
    AnekDevanagari_500Medium,
    AnekDevanagari_600SemiBold,
  });
  const [isRestored, setIsRestored] = useState(false);
  const isReady = isRestored && (hasFonts || !!fontError);
  useEffect(() => {
    void Promise.all([loadPreferences(), loadProduct(), restoreSession()])
      .then(() => Promise.all([lock(), loadKeptLogin()]))
      .finally(() => setIsRestored(true));
  }, []);
  useEffect(() => {
    if (isReady) void SplashScreen.hideAsync();
  }, [isReady]);
  return isReady;
}

function Screens() {
  useProductNews();
  const colors = useColors();
  const isNight = useIsNight();
  const isSignedIn = useSessionState((state) => state.status === 'signed-in');
  return (
    <>
      <StatusBar style={isNight || !isSignedIn ? 'light' : 'dark'} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}
      >
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
