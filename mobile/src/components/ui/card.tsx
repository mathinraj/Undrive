import { View, type ViewProps } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface CardProps extends ViewProps {
  /** Drop the inner padding, e.g. for edge-to-edge list rows. */
  flush?: boolean;
  /** Subtle muted surface variant instead of elevated card. */
  muted?: boolean;
}

export function Card({ flush, muted, style, ...rest }: CardProps) {
  const colors = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: muted ? colors.cardMuted : colors.card,
          borderRadius: Radius.lg,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: colors.border,
          boxShadow: muted ? undefined : colors.shadow,
          padding: flush ? 0 : Spacing.lg,
          overflow: 'hidden',
        },
        style,
      ]}
      {...rest}
    />
  );
}
