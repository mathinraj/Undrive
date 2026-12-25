import { Platform } from 'react-native';

const brand = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#60A5FA',
  onPrimary: '#FFFFFF',
  danger: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
};

const light = {
  ...brand,
  background: '#F8FAFC',
  card: '#FFFFFF',
  cardMuted: '#F1F5F9',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  shadow: '0 2px 12px rgba(15, 23, 42, 0.06)',
};

export type ThemeColors = typeof light;

const dark: ThemeColors = {
  ...brand,
  background: '#0b0d12',
  card: '#131720',
  cardMuted: '#1C2230',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  border: '#242B3A',
  shadow: '0 2px 12px rgba(0, 0, 0, 0.35)',
};

export const Colors = { light, dark };

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/**
 * Extra bottom padding tab screens need to clear the tab bar. The iOS tab bar floats over content;
 * the Android one sits below it and also covers the system navigation inset.
 */
export const BottomTabInset = Platform.select({ ios: 50, default: 0 });

/** Widest the content of a screen gets; on tablets, unfolded foldables and in landscape it's centered. */
export const MaxContentWidth = 720;

/** Style for a screen's content container (or a column inside one) that applies `MaxContentWidth`. */
export const contentWidth = {
  width: '100%',
  maxWidth: MaxContentWidth,
  alignSelf: 'center',
} as const;
