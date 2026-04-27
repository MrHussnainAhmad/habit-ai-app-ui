import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Sora_400Regular,
  Sora_500Medium,
  Sora_600SemiBold,
  Sora_700Bold,
} from '@expo-google-fonts/sora';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/utils/theme';
import { initNotifications, scheduleDailyRandomNotification } from './src/services/notifications';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { Asset } from 'expo-asset';

SplashScreen.preventAutoHideAsync().catch(() => null);

export default function App() {
  const [fontsLoaded] = useFonts({
    Sora_400Regular,
    Sora_500Medium,
    Sora_600SemiBold,
    Sora_700Bold,
  });
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const prepare = async () => {
      if (!fontsLoaded) return;
      try {
        await Asset.loadAsync([require('./assets/splash-icon.png')]);
        await initNotifications();
        await scheduleDailyRandomNotification().catch(() => null);
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.PORTRAIT_UP
        );
      } catch (err) {
        console.error('App init error:', err);
      } finally {
        setAppReady(true);
        SplashScreen.hideAsync().catch(() => null);
      }
    };

    prepare();
  }, [fontsLoaded]);

  if (!fontsLoaded || !appReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
