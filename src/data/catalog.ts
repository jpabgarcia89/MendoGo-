import type { Language } from '../i18n';
import { art, EVENT_GROUPS, eventGroup, type ArtKey, type EventGroup, type EventItem } from './events';
import type { EventStory } from './stories';
import type { EventText } from './translations/types';

/**
 * Catálogo remoto (public/catalog.json, generado por scripts/sync-inmendoza.mjs). Es el mismo modelo
 * que src/data/, pero en JSON: las imágenes locales van como `artKey` en lugar de require().
 */
type RemotePack = { events: Record<string, EventText>; stories: Record<string, EventStory> };

export type Catalog = {
  events: EventItem[];
  stories: Record<string, EventStory>;
  translations: Partial<Record<Language, RemotePack>>;
};

const CATALOG_VERSION = 1;
const THEMES = ['fiesta', 'bodega', 'familia'];
const GROUP_ART: Record<EventGroup, ArtKey> = {
  Música: 'escenario',
  Excursiones: 'excursion',
  Espectáculos: 'escenario',
  Gastronomía: 'mesa',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string';
const optional = (value: unknown, check: (value: unknown) => boolean) => value === undefined || check(value);
const isHttps = (value: unknown) => isText(value) && value.startsWith('https://');
const isDay = (value: unknown) => isText(value) && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isTextList = (value: unknown) => Array.isArray(value) && value.every(isText);
const isFlag = (value: unknown) => typeof value === 'boolean';
const isArtKey = (value: unknown): value is ArtKey => isText(value) && Object.hasOwn(art, value);

const isPrice = (value: unknown) =>
  isRecord(value) && typeof value.amount === 'number' && optional(value.from, isFlag) && optional(value.note, isText);

const isTier =(value: unknown) =>
  isRecord(value) && isText(value.id) && isText(value.name) && typeof value.price === 'number';

const isStory = (value: unknown) =>
  isRecord(value) && isText(value.headline) && isText(value.teaser) && isTextList(value.body);

const isEventText = (value: unknown) =>
  isRecord(value) &&
  isText(value.subtitle) &&
  isText(value.category) &&
  isText(value.description) &&
  [value.title, value.venue, value.neighborhood, value.priceNote].every((text) => optional(text, isText));

function parseEvent(value: unknown): EventItem | null {
  if (!isRecord(value)) return null;
  const valid =
    [value.id, value.title, value.subtitle, value.category, value.time, value.venue, value.neighborhood, value.address, value.description].every(isText) &&
    isDay(value.date) &&
    optional(value.endDate, isDay) &&
    optional(value.group, (group) => (EVENT_GROUPS as readonly unknown[]).includes(group)) &&
    optional(value.theme, (theme) => THEMES.includes(theme as string)) &&
    optional(value.lineupKind, (kind) => kind === 'artists' || kind === 'people') &&
    [value.multiVenue, value.free].every((flag) => optional(flag, isFlag)) &&
    [value.imageUrl, value.ticketUrl, value.sourceUrl].every((url) => optional(url, isHttps)) &&
    optional(value.ticketLabel, isText) &&
    optional(value.price, isPrice) &&
    isTextList(value.lineup) &&
    Array.isArray(value.tiers) &&
    value.tiers.every(isTier);
  if (!valid) return null;
  const { artKey, ...rest } = value;
  const event = rest as Omit<EventItem, 'image' | 'trendImage'>;
  // Un artKey que esta versión de la app no conoce usa la ilustración de su grupo.
  const image = art[isArtKey(artKey) ? artKey : GROUP_ART[eventGroup(event)]];
  return { ...event, image, trendImage: image };
}

/** Primer día del mes en curso según el teléfono (AAAA-MM-DD). */
const currentMonthStart = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
};

/**
 * Lee un catalog.json. Descarta los eventos mal formados y los que terminaron antes del mes en curso
 * (para no ocupar memoria); si no queda ninguno, lanza un error.
 */
export function parseCatalog(raw: string): Catalog {
  const data: unknown = JSON.parse(raw);
  if (!isRecord(data) || data.version !== CATALOG_VERSION || !Array.isArray(data.events)) {
    throw new Error('Unknown catalog format.');
  }
  const monthStart = currentMonthStart();
  const events = data.events
    .map(parseEvent)
    .filter((event) => event !== null)
    .filter((event) => (event.endDate ?? event.date) >= monthStart);
  if (!events.length) throw new Error('The catalog has no current events.');
  const ids = new Set(events.map((event) => event.id));
  const validEntries = <T>(value: unknown, check: (value: unknown) => boolean) =>
    (isRecord(value)
      ? Object.fromEntries(Object.entries(value).filter(([id, item]) => ids.has(id) && check(item)))
      : {}) as Record<string, T>;

  const translations: Catalog['translations'] = {};
  for (const language of ['en', 'pt', 'fr'] as const) {
    const pack = isRecord(data.translations) ? data.translations[language] : undefined;
    if (!isRecord(pack)) continue;
    translations[language] = {
      events: validEntries<EventText>(pack.events, isEventText),
      stories: validEntries<EventStory>(pack.stories, isStory),
    };
  }
  return { events, stories: validEntries<EventStory>(data.stories, isStory), translations };
}

let active: Catalog | null = null;

/** Catálogo que usan las notas y traducciones (como setCurrentLanguage: lo fija el store al dibujar). */
export function setActiveCatalog(catalog: Catalog | null) {
  active = catalog;
}

export const catalogText = (eventId: string, language: Language): EventText | undefined =>
  active?.translations[language]?.events[eventId];

export const catalogStory = (eventId: string, language: Language): EventStory | undefined =>
  language === 'es' ? active?.stories[eventId] : active?.translations[language]?.stories[eventId];
