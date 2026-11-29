import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Brand } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';

type MicButtonProps = {
  onPress?: () => void;
  active?: boolean;
  label?: string;
  listeningLabel?: string;
};

const SIZE = 148;

export function MicButton({
  onPress,
  active = false,
  label = 'Speak',
  listeningLabel = 'Listening…',
}: MicButtonProps) {
  return (
    <View style={styles.wrap}>
      {active ? <View style={styles.pulse} pointerEvents="none" /> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={active ? listeningLabel : label}
        accessibilityHint="Say a task like bhajan or doodh"
        onPress={onPress}
        style={({ pressed }) => [
          styles.outer,
          active && styles.outerActive,
          pressed && styles.outerPressed,
        ]}>
        <MaterialIcons name="mic" size={56} color={Brand.cream} />
      </Pressable>
      <ThemedText type="elderBold" style={styles.label}>
        {active ? listeningLabel : label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: Spacing.four,
  },
  pulse: {
    position: 'absolute',
    width: SIZE + 36,
    height: SIZE + 36,
    borderRadius: (SIZE + 36) / 2,
    backgroundColor: 'rgba(242, 138, 27, 0.22)',
    top: -18,
  },
  outer: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: Brand.saffron,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Brand.indigo,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  outerActive: {
    backgroundColor: Brand.indigo,
  },
  outerPressed: {
    transform: [{ scale: 0.97 }],
  },
  label: {
    textAlign: 'center',
    color: Brand.indigo,
    fontSize: 22,
  },
});