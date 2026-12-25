import { useState } from 'react';
import { Appearance, Image, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Fab } from '@/components/ui/fab';
import { Icon, type IconName } from '@/components/ui/icon';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { showDialog } from '@/lib/dialog';
import { loadPreferences, savePreferences, type ThemePreference } from '@/lib/preferences';

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'monitor' },
];

export default function PhaseOneHome() {
  const colors = useTheme();
  const [themePref, setThemePref] = useState<ThemePreference>(() => loadPreferences().theme);

  const selectTheme = (next: ThemePreference) => {
    setThemePref(next);
    savePreferences({ theme: next });
    Appearance.setColorScheme(next === 'system' ? 'auto' : next);
  };

  const openSampleDialog = () => {
    showDialog(
      'Undrive Dialog',
      'Themed modal dialogs replace Alert.alert across both light and dark modes.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Looks good', style: 'default' },
      ],
      { icon: 'info' }
    );
  };

  return (
    <View collapsable={false} style={{ flex: 1, backgroundColor: colors.background }}>
      <Screen
        title="Undrive"
        subtitle="Phase 1 · Foundation"
        hasFab
        headerLeft={
          <Image
            source={require('../../assets/images/splash-icon.png')}
            style={styles.logo}
            accessibilityLabel="Undrive logo"
          />
        }>
        <Card style={styles.section}>
          <View style={styles.rowHeader}>
            <Icon name="cloud" size={20} color={colors.primary} />
            <Text variant="heading">Your Drive, unseen.</Text>
          </View>
          <Text tone="secondary">
            Branding assets, Undrive color tokens, preferences, themed dialogs, and UI primitives
            are active. Google Sign-In and Drive appDataFolder arrive in Phase 2.
          </Text>
          <View style={styles.quotaBlock}>
            <View style={styles.quotaRow}>
              <Text variant="caption" tone="secondary">
                Storage bar preview
              </Text>
              <Text variant="caption" numeric>
                38%
              </Text>
            </View>
            <ProgressBar progress={0.38} />
          </View>
        </Card>

        <Card style={styles.section}>
          <Text variant="label" tone="secondary">
            Appearance
          </Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((option) => (
              <View key={option.value} style={styles.flex}>
                <Button
                  size="small"
                  icon={option.icon}
                  label={option.label}
                  variant={themePref === option.value ? 'primary' : 'secondary'}
                  onPress={() => selectTheme(option.value)}
                />
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.section}>
          <Text variant="label" tone="secondary">
            Components
          </Text>
          <Button label="Preview themed dialog" icon="info" onPress={openSampleDialog} />
          <Button
            label="Outline action"
            icon="folder"
            variant="outline"
            onPress={() => showDialog('Folder Action', 'Ready for Phase 3 folder management.')}
          />
          <Button
            label="Destructive preview"
            icon="delete"
            variant="destructive"
            onPress={() =>
              showDialog('Move to Trash?', 'This is a preview confirmation dialog.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Move', style: 'destructive' },
              ])
            }
          />
        </Card>
      </Screen>

      <Fab
        accessibilityLabel="Quick actions"
        actions={[
          {
            label: 'Upload file',
            icon: 'upload',
            onPress: () => showDialog('Coming in Phase 3', 'File uploads arrive in Phase 3.'),
          },
          {
            label: 'Photos & videos',
            icon: 'photo',
            onPress: () => showDialog('Coming in Phase 3', 'Gallery uploads arrive in Phase 3.'),
          },
          {
            label: 'New folder',
            icon: 'folderAdd',
            onPress: () => showDialog('Coming in Phase 3', 'Nested folders arrive in Phase 3.'),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
  },
  section: {
    gap: Spacing.md,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  quotaBlock: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  quotaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  themeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
