import {
  Niramit_400Regular,
  Niramit_500Medium,
  Niramit_600SemiBold,
  Niramit_700Bold,
} from '@expo-google-fonts/niramit';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Image, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { iconFonts } from '../components/Icon';
import { OnboardingGate } from '../components/Onboarding';
import { SplashIntro } from '../components/SplashIntro';
import { eventImageSource } from '../data/events';
import { AppStoreProvider, useAppStore } from '../state/store';
import { colors } from '../theme';

// El splash nativo (logo sobre fondo oscuro) queda visible hasta que la intro animada lo reemplaza.
void SplashScreen.preventAutoHideAsync();

const isWeb = Platform.OS === 'web';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Niramit_400Regular,
    Niramit_500Medium,
    Niramit_600SemiBold,
    Niramit_700Bold,
    ...iconFonts,
  });
  const [homeReady, setHomeReady] = useState(false);
  const [introDone, setIntroDone] = useState(isWeb);
  const markReady = useCallback(() => setHomeReady(true), []);
  const finishIntro = useCallback(() => setIntroDone(true), []);

  useEffect(() => {
    if (isWeb && fontsLoaded) SplashScreen.hide();
  }, [fontsLoaded]);

  if (fontError) throw fontError;

  return (
    <SafeAreaProvider>
      {fontsLoaded ? (
        <AppStoreProvider>
          <ThemedStack />
          {!isWeb ? <HomeReadySignal onReady={markReady} /> : null}
          {/* Tutorial de la primera vez: queda debajo de la intro del logo y aparece cuando esa se va. */}
          {!isWeb ? <OnboardingGate /> : null}
        </AppStoreProvider>
      ) : null}
      {!introDone ? <SplashIntro ready={fontsLoaded && homeReady} showName={fontsLoaded} onDone={finishIntro} /> : null}
    </SafeAreaProvider>
  );
}

/**
 * Avisa cuándo la pantalla de inicio está lista para mostrarse: datos guardados leídos (este
 * componente recién se monta después de eso) y las fotos de las primeras cards ya descargadas.
 */
function HomeReadySignal({ onReady }: { onReady: () => void }) {
  const { events } = useAppStore();
  useEffect(() => {
    let active = true;
    const urls = events
      .slice(0, 4)
      .map((event) => eventImageSource(event))
      .flatMap((source) => (source && typeof source === 'object' && 'uri' in source && source.uri ? [source.uri] : []));
    const prefetch = Promise.all(urls.map((url) => Image.prefetch(url).catch(() => false)));
    // Un margen corto para que el carrusel se mida y dibuje antes de destaparlo.
    const settle = new Promise((resolve) => setTimeout(resolve, 350));
    void Promise.all([prefetch, settle]).then(() => {
      if (active) onReady();
    });
    return () => {
      active = false;
    };
    // Sólo al arrancar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

function ThemedStack() {
  const { themeMode } = useAppStore();
  return (
    <>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        {/* Sin animación de navegación: la pantalla del evento hace su propio zoom desde la card (y de
            vuelta hacia ella). Es transparente para que la pantalla anterior se vea durante el zoom. */}
        <Stack.Screen
          name="event/[id]"
          options={{ animation: 'none', presentation: 'transparentModal', contentStyle: { backgroundColor: 'transparent' } }}
        />
        <Stack.Screen
          name="story/[id]"
          options={{ animation: 'none', presentation: 'transparentModal', contentStyle: { backgroundColor: 'transparent' } }}
        />
        <Stack.Screen name="directions/[id]" />
        <Stack.Screen name="checkout/[id]" />
        <Stack.Screen name="payment/[id]" />
        <Stack.Screen name="success" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="chat/[id]" />
        <Stack.Screen name="admin/events" />
      </Stack>
    </>
  );
}
