import { File, Paths } from 'expo-file-system';

import {
  DEFAULT_PREFERENCES,
  parsePreferences,
  type AppPreferences,
} from '@/lib/preferences-core';

export { DEFAULT_PREFERENCES, parsePreferences };
export type { AppPreferences, ThemePreference, ViewMode } from '@/lib/preferences-core';

const prefsFile = () => new File(Paths.document, 'preferences.json');

let cached: AppPreferences | null = null;

/** Loads device-only preferences from `Paths.document/preferences.json`. */
export function loadPreferences(): AppPreferences {
  if (cached) return cached;
  try {
    const file = prefsFile();
    cached = file.exists ? parsePreferences(file.textSync()) : { ...DEFAULT_PREFERENCES };
  } catch {
    cached = { ...DEFAULT_PREFERENCES };
  }
  return cached;
}

/** Merges and persists a partial update to device-only preferences. */
export function savePreferences(patch: Partial<AppPreferences>): AppPreferences {
  const current = loadPreferences();
  const next = parsePreferences(JSON.stringify({ ...current, ...patch }));
  cached = next;
  try {
    const file = prefsFile();
    if (!file.exists) file.create();
    file.writeSync(JSON.stringify(next));
  } catch {
    // Keep the in-memory preference update active for this session.
  }
  return next;
}
