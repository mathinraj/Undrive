import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'destructive';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  /** `small` is for inline actions inside list rows and toolbars. */
  size?: 'regular' | 'small';
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  size = 'regular',
}: ButtonProps) {
  const small = size === 'small';
  const colors = useTheme();
  const background = {
    primary: colors.primary,
    secondary: colors.cardMuted,
    outline: 'transparent',
    destructive: colors.danger,
  }[variant];
  const foreground = {
    primary: colors.onPrimary,
    secondary: colors.text,
    outline: colors.primary,
    destructive: colors.onPrimary,
  }[variant];
  const borderColor = variant === 'outline' ? colors.border : 'transparent';

  return (
    <View
      style={[
        styles.clip,
        variant === 'outline' && { borderWidth: 1, borderColor },
        disabled && styles.disabled,
      ]}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        android_ripple={{
          color:
            variant === 'primary' || variant === 'destructive'
              ? 'rgba(255, 255, 255, 0.25)'
              : colors.border,
        }}
        style={({ pressed }) => [
          styles.button,
          small && styles.small,
          { backgroundColor: background },
          pressed && Platform.OS === 'ios' && styles.pressed,
        ]}>
        {icon ? <Icon name={icon} size={small ? 16 : 20} color={foreground} /> : null}
        <Text
          variant={small ? 'caption' : 'bodyStrong'}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[{ color: foreground }, small && styles.smallLabel]}>
          {label}
        </Text>
      </Pressable>
    </View>
  );
}

export interface IconButtonProps {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
}

export function IconButton({ icon, onPress, accessibilityLabel }: IconButtonProps) {
  const colors = useTheme();
  return (
    <View
      style={[
        styles.iconClip,
        { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        android_ripple={{ color: colors.border }}
        style={styles.iconButton}>
        <Icon name={icon} size={22} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    paddingHorizontal: Spacing.xl,
  },
  small: {
    minHeight: 34,
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
  },
  smallLabel: {
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
  iconClip: {
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
