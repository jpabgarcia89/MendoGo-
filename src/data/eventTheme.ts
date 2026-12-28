import { getThemeMode } from '../theme';
import { eventGroup, type EventItem } from './events';

/**
 * Temas visuales por tipo de evento: el color acompaña lo que busca la persona.
 *  - fiesta:  noche, música, boliches, DJ, recitales → violeta / magenta.
 *  - bodega:  vino, gastronomía, brindis, ferias → ámbar / bordó.
 *  - familia: excursiones, teatro, parques, coros, actividades de día → verde agua / celeste.
 * Paletas tomadas del prototipo "Liquid Glass" (acento + resplandor + esferas de fondo).
 */
export type EventThemeKey = 'fiesta' | 'bodega' | 'familia';

type ThemeSpec = {
  /** Relleno de pastillas y botones (lleva texto blanco). */
  fill: string;
  /** Acento para texto/íconos sobre fondo claro y sobre fondo oscuro (contraste legible). */
  textLight: string;
  textDark: string;
  /** Resplandor detrás de la card destacada. */
  glow: string;
  /** Esferas difuminadas del fondo (3, como el fondo de vidrio de la app). */
  orbs: [string, string, string];
};

export const EVENT_THEMES: Record<EventThemeKey, ThemeSpec> = {
  fiesta: {
    fill: '#7C3AED',
    textLight: '#6D28D9',
    textDark: '#A78BFA',
    glow: '#8B5CF6',
    orbs: ['#8B5CF6', '#EC4899', '#6D28D9'],
  },
  bodega: {
    fill: '#C2410C',
    textLight: '#B45309',
    textDark: '#F59E0B',
    glow: '#D97706',
    orbs: ['#D97706', '#9F1239', '#F59E0B'],
  },
  familia: {
    fill: '#0F766E',
    textLight: '#0F766E',
    textDark: '#2DD4BF',
    glow: '#0D9488',
    orbs: ['#0D9488', '#0EA5E9', '#22C55E'],
  },
};

/** Tema del evento: el cargado a mano o uno deducido de su grupo. */
export function eventThemeKey(event: Pick<EventItem, 'theme' | 'group' | 'category' | 'lineupKind'>): EventThemeKey {
  if (event.theme) return event.theme;
  switch (eventGroup(event)) {
    case 'Música':
      // Coros escolares y elencos (lineupKind 'people') son planes de día, para toda la familia.
      return event.lineupKind === 'people' ? 'familia' : 'fiesta';
    case 'Gastronomía':
      return 'bodega';
    default:
      return 'familia';
  }
}

export type EventPalette = ThemeSpec & { key: EventThemeKey; text: string; soft: string };

/** Paleta del evento para el modo (claro/oscuro) activo. */
export function eventPalette(event: Pick<EventItem, 'theme' | 'group' | 'category' | 'lineupKind'>): EventPalette {
  const key = eventThemeKey(event);
  const spec = EVENT_THEMES[key];
  const dark = getThemeMode() === 'dark';
  return { ...spec, key, text: dark ? spec.textDark : spec.textLight, soft: withAlpha(spec.glow, dark ? 0.22 : 0.14) };
}

/** '#RRGGBB' + alfa → 'rgba(...)'. */
export function withAlpha(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
