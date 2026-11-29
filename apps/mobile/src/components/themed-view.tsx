import { StyleSheet, View, type ViewProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
};

export function ThemedView({ style, lightColor, darkColor, type, ...otherProps }: ThemedViewProps) {
  const theme = useTheme();

  const flattenedStyle = StyleSheet.flatten([
    { backgroundColor: theme[type ?? 'background'] },
    style,
  ]);

  return <View style={flattenedStyle} {...otherProps} />;
}
