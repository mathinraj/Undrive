export type ThemePreference = 'light' | 'dark' | 'system';
export type ViewMode = 'grid' | 'list';

export interface AppPreferences {
  theme: ThemePreference;
  viewMode: ViewMode;
  autoLockMinutes: number;
  lockEnabled: boolean;
  lockBiometric: boolean;
  downloadFolderUri: string | null;
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'system',
  viewMode: 'grid',
  autoLockMinutes: 5,
  lockEnabled: false,
  lockBiometric: false,
  downloadFolderUri: null,
};

const VALID_THEMES = new Set<ThemePreference>(['light', 'dark', 'system']);
const VALID_VIEW_MODES = new Set<ViewMode>(['grid', 'list']);

function parseTheme(value: unknown): ThemePreference {
  return typeof value === 'string' && VALID_THEMES.has(value as ThemePreference)
    ? (value as ThemePreference)
    : DEFAULT_PREFERENCES.theme;
}

function parseViewMode(value: unknown): ViewMode {
  return typeof value === 'string' && VALID_VIEW_MODES.has(value as ViewMode)
    ? (value as ViewMode)
    : DEFAULT_PREFERENCES.viewMode;
}

function parseAutoLockMinutes(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_PREFERENCES.autoLockMinutes;
  }
  const rounded = Math.round(value);
  if (rounded < 1 || rounded > 60) {
    return DEFAULT_PREFERENCES.autoLockMinutes;
  }
  return rounded;
}

/** Parses device-only JSON preferences, falling back safely on missing or corrupt data. */
export function parsePreferences(raw: string | null): AppPreferences {
  if (!raw) return { ...DEFAULT_PREFERENCES };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ...DEFAULT_PREFERENCES };
  }

  const record = parsed as Record<string, unknown>;
  return {
    theme: parseTheme(record.theme),
    viewMode: parseViewMode(record.viewMode),
    autoLockMinutes: parseAutoLockMinutes(record.autoLockMinutes),
    lockEnabled: typeof record.lockEnabled === 'boolean' ? record.lockEnabled : false,
    lockBiometric: typeof record.lockBiometric === 'boolean' ? record.lockBiometric : false,
    downloadFolderUri:
      typeof record.downloadFolderUri === 'string' && record.downloadFolderUri.length > 0
        ? record.downloadFolderUri
        : null,
  };
}
