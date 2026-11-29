import { DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import AppTabs from '@/components/app-tabs';
import { Brand } from '@/constants/brand';

SplashScreen.preventAutoHideAsync();

const UngliTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Brand.saffron,
    background: Brand.cream,
    card: Brand.cream,
    text: Brand.indigo,
    border: 'rgba(31, 42, 90, 0.12)',
  },
};

export default function TabLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <ThemeProvider value={UngliTheme}>
      <AppTabs />
    </ThemeProvider>
  );
}
