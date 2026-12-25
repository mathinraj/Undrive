import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface FabAction {
  label: string;
  icon: IconName;
  onPress: () => void;
}

export interface FabProps {
  /** Primary press handler when no expandable `actions` are passed. */
  onPress?: () => void;
  /** Expandable quick actions (e.g., Upload file, Photos & videos, New folder). */
  actions?: FabAction[];
  accessibilityLabel: string;
  icon?: IconName;
  label?: string;
}

/** Bottom padding for scrollable content on screens that show a `Fab`, so the last row isn't covered. */
export const FAB_CLEARANCE = 56 + Spacing.lg;

export function Fab({ onPress, actions, accessibilityLabel, icon = 'add', label }: FabProps) {
  const colors = useTheme();
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);

  const right = Math.max(0, (width - MaxContentWidth) / 2) + Spacing.lg;
  const bottom = BottomTabInset + Spacing.lg;
  const hasActions = Boolean(actions && actions.length > 0);

  const handleToggle = () => {
    if (hasActions) {
      setOpen((prev) => !prev);
    } else {
      onPress?.();
    }
  };

  return (
    <>
      {open && hasActions ? (
        <Pressable
          style={styles.backdrop}
          accessibilityLabel="Close menu"
          onPress={() => setOpen(false)}
        />
      ) : null}

      <View style={[styles.anchor, { right, bottom }]} pointerEvents="box-none">
        {open && actions ? (
          <View style={styles.menu}>
            {actions.map((action) => (
              <Pressable
                key={action.label}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                onPress={() => {
                  setOpen(false);
                  action.onPress();
                }}
                android_ripple={{ color: colors.border }}
                style={[
                  styles.menuItem,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    boxShadow: colors.shadow,
                  },
                ]}>
                <Icon name={action.icon} size={20} color={colors.primary} />
                <Text variant="bodyStrong">{action.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View
          style={[
            styles.container,
            {
              backgroundColor: colors.primary,
              boxShadow: '0 6px 16px rgba(37, 99, 235, 0.35)',
            },
          ]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ expanded: hasActions ? open : undefined }}
            onPress={handleToggle}
            android_ripple={{ color: 'rgba(255, 255, 255, 0.3)' }}
            style={[styles.button, label && !hasActions ? styles.extended : null]}>
            <Icon name={open ? 'close' : icon} size={28} color={colors.onPrimary} />
            {label && !hasActions ? (
              <Text variant="bodyStrong" tone="onPrimary">
                {label}
              </Text>
            ) : null}
          </Pressable>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  anchor: {
    position: 'absolute',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  menu: {
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    borderWidth: 1,
    overflow: 'hidden',
  },
  container: {
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  button: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  extended: {
    width: 'auto',
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.lg,
  },
});
