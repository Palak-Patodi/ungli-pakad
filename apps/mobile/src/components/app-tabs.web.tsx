import { Slot, usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { ThemedText } from './themed-text';

const TABS = [
  { href: '/' as const, label: 'Guide', match: (path: string) => path === '/' || path === '' },
  {
    href: '/parivar' as const,
    label: 'Family',
    match: (path: string) => path.startsWith('/parivar'),
  },
];

export default function AppTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={styles.slot}>
        <Slot />
      </View>

      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
        {TABS.map((tab) => {
          const focused = tab.match(pathname);
          return (
            <Pressable
              key={tab.href}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              onPress={() => router.push(tab.href)}
              style={styles.tab}>
              <ThemedText type="elderBold" style={focused ? styles.labelOn : styles.labelOff}>
                {tab.label}
              </ThemedText>
              <View style={[styles.dot, focused && styles.dotOn]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.cream,
  },
  slot: {
    flex: 1,
    minHeight: 0,
  },
  tabBar: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: 'rgba(255, 247, 234, 0.96)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(31, 42, 90, 0.1)',
    paddingTop: Spacing.two,
    paddingHorizontal: Spacing.five,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  labelOn: {
    color: Brand.indigo,
  },
  labelOff: {
    color: '#8A90A8',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },
  dotOn: {
    backgroundColor: Brand.saffron,
  },
});