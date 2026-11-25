import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { AppProvider, useApp } from '../context/AppContext';
import { SplashView } from '../components/SplashView';
import { C, FONT } from '../constants/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const commonHeaderOptions = {
  headerStyle: { backgroundColor: C.bg },
  headerTintColor: C.ink,
  headerTitleStyle: {
    fontFamily: FONT.displayBold,
    fontSize: 20,
    color: C.ink,
  },
  headerShadowVisible: false,
};

function RootNavigator({ fontsLoaded }) {
  const { session, ready } = useApp();
  const segments = useSegments();
  const router = useRouter();
  const [minDelayDone, setMinDelayDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), 1100);
    return () => clearTimeout(timer);
  }, []);

  const appReady = fontsLoaded && ready && minDelayDone;

  useEffect(() => {
    if (fontsLoaded && ready) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, ready]);

  useEffect(() => {
    if (!appReady) return;
    const first = segments[0];

    if (!session) {
      if (first !== 'auth') {
        router.replace('/auth');
      }
      return;
    }

    if (session.user?.role === 'seller') {
      if (!first || first === 'auth' || first === '(buyer)') {
        router.replace('/(seller)');
      }
    } else {
      if (!first || first === 'auth' || first === '(seller)') {
        router.replace('/(buyer)');
      }
    }
  }, [appReady, session, segments, router]);

  if (!appReady) {
    return <SplashView />;
  }

  return (
    <Stack screenOptions={commonHeaderOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="(buyer)" options={{ headerShown: false }} />
      <Stack.Screen name="(seller)" options={{ headerShown: false }} />
      <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="checkout" options={{ headerShown: false }} />
      <Stack.Screen
        name="done/[orderId]"
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <RootNavigator fontsLoaded={fontsLoaded} />
      </AppProvider>
    </SafeAreaProvider>
  );
}
