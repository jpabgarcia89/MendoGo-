import { MaterialSymbols_400Regular } from '@expo-google-fonts/material-symbols/400Regular';
import { MaterialSymbols_400Regular_Filled } from '@expo-google-fonts/material-symbols/400Regular_Filled';
import { SymbolView } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Material Symbols (the icon set used by Android 16/17 and Material 3 Expressive).
 * Keys keep the old kebab-case names used across the app; values are the official
 * Material Symbols names from fonts.google.com/icons.
 */
const symbols = {
  'account-circle': 'account_circle',
  add: 'add',
  'arrow-back': 'arrow_back',
  'arrow-forward': 'arrow_forward',
  'calendar-month': 'calendar_month',
  'chat-bubble-outline': 'chat_bubble',
  check: 'check',
  'check-circle': 'check_circle',
  'chevron-left': 'chevron_left',
  'chevron-right': 'chevron_right',
  close: 'close',
  'confirmation-number': 'confirmation_number',
  contactless: 'contactless',
  'credit-card': 'credit_card',
  'dark-mode': 'dark_mode',
  'language': 'language',
  'light-mode': 'light_mode',
  'smartphone': 'smartphone',
  'delete-outline': 'delete',
  'door-front': 'door_front',
  edit: 'edit',
  'error-outline': 'error',
  event: 'event',
  'event-available': 'event_available',
  favorite: 'favorite',
  'favorite-border': 'favorite',
  forum: 'forum',
  'graphic-eq': 'graphic_eq',
  groups: 'groups',
  headphones: 'headphones',
  'music-note': 'music_note',
  person: 'person',
  'open-in-new': 'open_in_new',
  home: 'home',
  'info-outline': 'info',
  'location-on': 'location_on',
  lock: 'lock',
  map: 'map',
  'more-vert': 'more_vert',
  'near-me': 'near_me',
  remove: 'remove',
  schedule: 'schedule',
  search: 'search',
  'search-off': 'search_off',
  send: 'send',
  'verified-user': 'verified_user',
  visibility: 'visibility',
  'visibility-off': 'visibility_off',
} as const;

export type IconName = keyof typeof symbols;

const outlined = { name: 'MaterialSymbols_400Regular', font: MaterialSymbols_400Regular };
const filledWeight = { name: 'MaterialSymbols_400Regular_Filled', font: MaterialSymbols_400Regular_Filled };

/** Fonts to preload at startup so switching between outlined and filled never flashes. */
export const iconFonts = {
  MaterialSymbols_400Regular,
  MaterialSymbols_400Regular_Filled,
};

type IconProps = {
  name: IconName;
  size?: number;
  color: string;
  /** Filled variant — Material 3 uses it for active/selected states. */
  filled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Icon({ name, size = 24, color, filled = name === 'favorite', style }: IconProps) {
  const symbol = symbols[name];
  return (
    <SymbolView
      name={{ ios: 'circle', android: symbol, web: symbol }}
      weight={{ ios: 'regular', android: filled ? filledWeight : outlined }}
      size={size}
      tintColor={color}
      style={style}
      accessible={false}
    />
  );
}
