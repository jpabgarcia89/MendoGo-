import { Platform, StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

export type ThemeMode = 'light' | 'dark';

/**
 * Paleta "Aurora" — minimalista, pensada para superficies glassmorphism.
 * Cada token tiene versión clara y oscura.
 */
const lightPalette = {
  background: '#EEF1F8',
  bgGradient: ['#F7EEF4', '#EEF1F8', '#E3EEF3'] as [string, string, string],
  surface: '#FFFFFF',
  navy: '#0E1525', // tinta: títulos e íconos
  text: '#2A3448',
  muted: '#667085',
  primary: '#5B4CF0', // acento para íconos, textos y bordes (contraste AA sobre la superficie)
  primaryFill: '#5B4CF0', // relleno de botones / elementos activos (lleva texto blanco encima)
  primarySoft: '#ECEAFF',
  onPrimary: '#FFFFFF', // texto/íconos sobre primario y estados de color
  accent: '#0E9BB0',
  pink: '#FF7AA8',
  line: 'rgba(14,21,37,0.08)',
  success: '#1F8A5B',
  successSoft: '#E8F5EF',
  danger: '#D1364A',
  yellow: '#FFC857',
  inverseMuted: 'rgba(255,255,255,0.7)', // texto secundario sobre fondo tinta
  overlay: 'rgba(255,255,255,0.97)',
  glass: 'rgba(255,255,255,0.58)',
  glassStrong: 'rgba(255,255,255,0.80)',
  glassLabel: 'rgba(255,255,255,0.6)',
  glassBorder: 'rgba(255,255,255,0.75)',
  glassHighlight: 'rgba(255,255,255,0.98)',
  orbOpacity: 1,
};

export type Palette = typeof lightPalette;

const darkPalette: Palette = {
  background: '#0B0F1A',
  bgGradient: ['#140F24', '#0B0F1A', '#06141A'],
  surface: '#161B2B',
  navy: '#EEF1FA',
  text: '#C9D0E0',
  muted: '#9AA3B8',
  primary: '#9F8FFF', // violeta intenso pero legible sobre vidrio oscuro (~5,8:1)
  primaryFill: '#6F5FF5',
  primarySoft: 'rgba(160,148,255,0.20)',
  onPrimary: '#FFFFFF',
  accent: '#2CC4D8',
  pink: '#FF7AA8',
  line: 'rgba(255,255,255,0.10)',
  success: '#3DBA85',
  successSoft: 'rgba(61,186,133,0.16)',
  danger: '#FF6B7D',
  yellow: '#FFC857',
  inverseMuted: 'rgba(11,15,26,0.62)',
  overlay: 'rgba(22,27,43,0.97)',
  glass: 'rgba(255,255,255,0.07)',
  glassStrong: 'rgba(28,33,52,0.82)',
  glassLabel: 'rgba(12,16,28,0.55)',
  glassBorder: 'rgba(255,255,255,0.14)',
  glassHighlight: 'rgba(255,255,255,0.28)',
  orbOpacity: 0.75,
};

/** Tokens vivos: se actualizan en el lugar al cambiar de tema (ver applyTheme). */
export const colors: Palette = { ...lightPalette };

export const font = {
  regular: 'Niramit_400Regular',
  medium: 'Niramit_500Medium',
  semiBold: 'Niramit_600SemiBold',
  bold: 'Niramit_700Bold',
} as const;

/** Desenfoque real del fondo en la web (backdrop-filter). En Android lo hace <GlassCard> con expo-blur. */
const webBlur = (px: number) =>
  Platform.OS === 'web'
    ? ({ backdropFilter: `blur(${px}px) saturate(170%)`, WebkitBackdropFilter: `blur(${px}px) saturate(170%)` } as ViewStyle)
    : {};

function buildSurfaces(mode: ThemeMode, p: Palette) {
  const dark = mode === 'dark';
  /** Sombra en capas (boxShadow: Android New Architecture + web) y filo de luz interior. */
  const shadow: ViewStyle = {
    boxShadow: dark
      ? '0px 24px 48px -16px rgba(0,0,0,0.65), 0px 6px 14px -4px rgba(0,0,0,0.35), inset 0px 1px 1px 0px rgba(255,255,255,0.12)'
      : '0px 22px 44px -14px rgba(42,47,107,0.28), 0px 6px 14px -4px rgba(42,47,107,0.10), inset 0px 1px 1px 0px rgba(255,255,255,0.85)',
  };
  const glass: ViewStyle = {
    backgroundColor:
      Platform.OS === 'web' ? (dark ? p.glass : 'rgba(255,255,255,0.40)') : dark ? 'rgba(30,36,56,0.62)' : 'rgba(255,255,255,0.62)',
    borderWidth: 1,
    borderColor: dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.45)',
    borderTopColor: p.glassHighlight,
    borderLeftColor: dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.85)',
    ...shadow,
    ...webBlur(24),
  };
  const glassStrong: ViewStyle = {
    ...glass,
    backgroundColor: Platform.OS === 'web' && !dark ? 'rgba(255,255,255,0.62)' : p.glassStrong,
    ...webBlur(32),
  };
  return { shadow, glass, glassStrong };
}

const initialSurfaces = buildSurfaces('light', lightPalette);
/** Superficie glassmorphism: relleno translúcido, borde con luz arriba-izquierda y sombra profunda. */
export const glass: ViewStyle = { ...initialSurfaces.glass };
export const glassStrong: ViewStyle = { ...initialSurfaces.glassStrong };

export const spacing = {
  page: 16,
  cardRadius: 24,
  shadow: { ...initialSurfaces.shadow } as ViewStyle,
};

let themeVersion = 0;
let currentMode: ThemeMode = 'light';

export const getThemeMode = () => currentMode;

/** Cambia la paleta en el lugar; los estilos creados con themedStyles se regeneran al próximo render. */
export function applyTheme(mode: ThemeMode) {
  if (mode === currentMode) return;
  currentMode = mode;
  const palette = mode === 'dark' ? darkPalette : lightPalette;
  Object.assign(colors, palette);
  const surfaces = buildSurfaces(mode, palette);
  replaceContents(glass, surfaces.glass);
  replaceContents(glassStrong, surfaces.glassStrong);
  replaceContents(spacing.shadow, surfaces.shadow);
  themeVersion += 1;
}

function replaceContents(target: ViewStyle, source: ViewStyle) {
  for (const key of Object.keys(target)) delete (target as Record<string, unknown>)[key];
  Object.assign(target, source);
}

/**
 * Como StyleSheet.create, pero recalcula los estilos cuando cambia el tema.
 * Uso: const styles = themedStyles(() => ({ card: { backgroundColor: colors.surface } }));
 */
type NamedStyles = { [key: string]: ViewStyle | TextStyle | ImageStyle };

export function themedStyles<T extends NamedStyles>(factory: () => T & NamedStyles): Readonly<T> {
  let cache: Readonly<T> = StyleSheet.create(factory());
  let builtFor = themeVersion;
  return new Proxy({} as Readonly<T>, {
    get(_target, key) {
      if (builtFor !== themeVersion) {
        cache = StyleSheet.create(factory());
        builtFor = themeVersion;
      }
      return cache[key as keyof T];
    },
  });
}
