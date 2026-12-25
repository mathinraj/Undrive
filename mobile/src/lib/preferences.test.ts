import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_PREFERENCES, parsePreferences } from './preferences-core';

test('returns defaults for null or corrupt json', () => {
  assert.deepEqual(parsePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(parsePreferences('{bad'), DEFAULT_PREFERENCES);
});

test('clamps invalid theme and autoLockMinutes', () => {
  const prefs = parsePreferences(
    JSON.stringify({ theme: 'neon', autoLockMinutes: -5, viewMode: 'list' })
  );
  assert.equal(prefs.theme, 'system');
  assert.equal(prefs.autoLockMinutes, 5);
  assert.equal(prefs.viewMode, 'list');
});

test('preserves valid preference values and trims invalid optionals', () => {
  const prefs = parsePreferences(
    JSON.stringify({
      theme: 'dark',
      viewMode: 'grid',
      autoLockMinutes: 15,
      lockEnabled: true,
      lockBiometric: true,
      downloadFolderUri: 'content://downloads/tree/123',
    })
  );
  assert.deepEqual(prefs, {
    theme: 'dark',
    viewMode: 'grid',
    autoLockMinutes: 15,
    lockEnabled: true,
    lockBiometric: true,
    downloadFolderUri: 'content://downloads/tree/123',
  });
});

test('normalizes out-of-range autoLockMinutes and non-string downloadFolderUri', () => {
  const prefs = parsePreferences(
    JSON.stringify({
      autoLockMinutes: 999,
      lockEnabled: 'yes',
      downloadFolderUri: 42,
    })
  );
  assert.equal(prefs.autoLockMinutes, 5);
  assert.equal(prefs.lockEnabled, false);
  assert.equal(prefs.downloadFolderUri, null);
});
