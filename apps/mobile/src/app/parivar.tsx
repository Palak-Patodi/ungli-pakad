import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import UngliGuide from '../../modules/ungli-guide';

import { LogoMark } from '@/components/brand/logo-mark';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { Brand } from '@/constants/brand';
import { Spacing } from '@/constants/theme';

export default function ParivarScreen() {
  const [a11y, setA11y] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(() => {
    try {
      setA11y(UngliGuide.isAccessibilityEnabled());
      setOverlay(UngliGuide.canDrawOverlays());
      setMessage(null);
    } catch {
      setMessage('Open settings on the phone');
    }
  }, []);

  const openA11y = useCallback(async () => {
    if (Platform.OS === 'web') {
      setMessage('Do this on the phone');
      return;
    }
    try {
      await UngliGuide.openAccessibilitySettings();
      refresh();
    } catch {
      setMessage('Could not open settings');
    }
  }, [refresh]);

  const openOverlay = useCallback(async () => {
    if (Platform.OS === 'web') {
      setMessage('Do this on the phone');
      return;
    }
    try {
      await UngliGuide.openOverlaySettings();
      refresh();
    } catch {
      setMessage('Could not open settings');
    }
  }, [refresh]);

  return (
    <ScreenShell showStop={false}>
      <View style={styles.hero}>
        <LogoMark size={64} />
        <ThemedText type="title" style={styles.title}>
          Family
        </ThemedText>
        <ThemedText type="elder" style={styles.lead}>
          Set permissions on the elder’s phone
        </ThemedText>
      </View>

      <View style={styles.list}>
        <Row
          title="Read the screen"
          detail={a11y ? 'On' : 'Tap to turn on'}
          onPress={() => void openA11y()}
        />
        <Row
          title="Show the circle"
          detail={overlay ? 'Allowed' : 'Tap to turn on'}
          onPress={() => void openOverlay()}
        />
        <Row title="Refresh status" detail="Check what’s on" onPress={refresh} />
      </View>

      {message ? (
        <ThemedText type="elder" style={styles.message}>
          {message}
        </ThemedText>
      ) : null}
    </ScreenShell>
  );
}

function Row({
  title,
  detail,
  onPress,
}: {
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.rowText}>
        <ThemedText type="elderBold" style={styles.rowTitle}>
          {title}
        </ThemedText>
        <ThemedText type="small" style={styles.rowDetail}>
          {detail}
        </ThemedText>
      </View>
      <ThemedText type="elderBold" style={styles.chevron}>
        ›
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: Spacing.six,
    gap: Spacing.two,
    width: '100%',
  },
  title: {
    fontSize: 36,
    lineHeight: 42,
    color: Brand.indigo,
    textAlign: 'center',
  },
  lead: {
    textAlign: 'center',
    color: '#4A5178',
  },
  list: {
    marginTop: Spacing.six,
    width: '100%',
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.four,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(31, 42, 90, 0.12)',
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    color: Brand.indigo,
  },
  rowDetail: {
    color: '#4A5178',
  },
  chevron: {
    color: Brand.saffron,
    fontSize: 28,
    lineHeight: 28,
  },
  message: {
    marginTop: Spacing.five,
    textAlign: 'center',
    color: '#4A5178',
  },
});