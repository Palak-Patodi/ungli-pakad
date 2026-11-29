import '@/global.css';

import { Brand } from '@/constants/brand';
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: Brand.indigo,
    background: Brand.cream,
    backgroundElement: '#FFFDF8',
    backgroundSelected: '#F5E9D4',
    textSecondary: '#4A5178',
    accent: Brand.saffron,
    danger: '#C62828',
    onAccent: Brand.cream,
    onIndigo: Brand.cream,
    indigo: Brand.indigo,
  },
  dark: {
    text: Brand.cream,
    background: Brand.indigo,
    backgroundElement: '#2A3768',
    backgroundSelected: '#354478',
    textSecondary: '#D4D9F0',
    accent: Brand.saffron,
    danger: '#EF9A9A',
    onAccent: Brand.indigo,
    onIndigo: Brand.cream,
    indigo: Brand.indigo,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-body)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 480;