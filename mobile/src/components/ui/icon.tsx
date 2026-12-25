import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, useWindowDimensions, type ColorValue } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

/** SF Symbols on iOS, Material Symbols on Android. Add new icons here rather than inline. */
const ICONS = {
  folder: { ios: 'folder', android: 'folder', web: 'folder' },
  folderOpen: { ios: 'folder.fill', android: 'folder_open', web: 'folder_open' },
  file: { ios: 'doc', android: 'description', web: 'description' },
  image: { ios: 'photo', android: 'image', web: 'image' },
  video: { ios: 'film', android: 'movie', web: 'movie' },
  audio: { ios: 'waveform', android: 'audio_file', web: 'audio_file' },
  pdf: { ios: 'doc.richtext', android: 'picture_as_pdf', web: 'picture_as_pdf' },
  archive: { ios: 'archivebox', android: 'folder_zip', web: 'folder_zip' },
  code: { ios: 'chevron.left.forwardslash.chevron.right', android: 'code', web: 'code' },
  spreadsheet: { ios: 'tablecells', android: 'table_chart', web: 'table_chart' },
  slides: { ios: 'play.rectangle', android: 'slideshow', web: 'slideshow' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  grid: { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' },
  list: { ios: 'list.bullet', android: 'view_list', web: 'view_list' },
  sort: { ios: 'arrow.up.arrow.down', android: 'sort', web: 'sort' },
  arrowUp: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  arrowDown: { ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  upload: { ios: 'arrow.up.doc', android: 'upload', web: 'upload' },
  photo: { ios: 'photo.on.rectangle', android: 'photo_library', web: 'photo_library' },
  folderAdd: { ios: 'folder.badge.plus', android: 'create_new_folder', web: 'create_new_folder' },
  download: { ios: 'arrow.down.circle', android: 'download', web: 'download' },
  share: { ios: 'square.and.arrow.up', android: 'share', web: 'share' },
  move: { ios: 'folder.badge.questionmark', android: 'drive_file_move', web: 'drive_file_move' },
  copy: { ios: 'doc.on.doc', android: 'content_copy', web: 'content_copy' },
  delete: { ios: 'trash', android: 'delete', web: 'delete' },
  restore: { ios: 'arrow.uturn.backward', android: 'restore_from_trash', web: 'restore_from_trash' },
  more: { ios: 'ellipsis', android: 'more_vert', web: 'more_vert' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  lockOpen: { ios: 'lock.open', android: 'lock_open', web: 'lock_open' },
  fingerprint: { ios: 'faceid', android: 'fingerprint', web: 'fingerprint' },
  sun: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' },
  moon: { ios: 'moon', android: 'dark_mode', web: 'dark_mode' },
  monitor: { ios: 'display', android: 'desktop_windows', web: 'desktop_windows' },
  cloud: { ios: 'icloud', android: 'cloud', web: 'cloud' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  feedback: { ios: 'bubble.left.and.exclamationmark.bubble.right', android: 'feedback', web: 'feedback' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

export interface IconProps {
  name: IconName;
  size?: number;
  color?: ColorValue;
}

export function Icon({ name, size = 24, color }: IconProps) {
  const colors = useTheme();
  // Android draws Material Symbols as font glyphs that scale with system font size while their box stays `size`.
  const { fontScale } = useWindowDimensions();
  const glyph = Platform.OS === 'android' ? size / fontScale : size;
  return (
    <SymbolView
      name={ICONS[name]}
      size={glyph}
      style={{ width: size, height: size }}
      tintColor={color ?? colors.text}
    />
  );
}
