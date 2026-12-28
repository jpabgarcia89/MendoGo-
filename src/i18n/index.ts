import { messages as en } from './messages/en';
import { messages as es, type MessageKey } from './messages/es';
import { messages as fr } from './messages/fr';
import { messages as pt } from './messages/pt';

/**
 * Idiomas de la app. El español es el idioma base: todo texto nuevo se escribe primero en
 * messages/es.ts y TypeScript obliga a agregarlo en los otros tres (si falta, no compila).
 */
export const LANGUAGES = ['es', 'en', 'pt', 'fr'] as const;
export type Language = (typeof LANGUAGES)[number];
export type { MessageKey };

export const LANGUAGE_INFO: Record<Language, { name: string; short: string; locale: string }> = {
  es: { name: 'Español', short: 'ES', locale: 'es-AR' },
  en: { name: 'English', short: 'EN', locale: 'en-US' },
  pt: { name: 'Português', short: 'PT', locale: 'pt-BR' },
  fr: { name: 'Français', short: 'FR', locale: 'fr-FR' },
};

const dictionaries: Record<Language, Record<MessageKey, string>> = { es, en, pt, fr };

const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);

/** Idioma del teléfono (o del navegador); si no es uno de los cuatro, español. */
export function deviceLanguage(): Language {
  try {
    const nav = (globalThis as { navigator?: { language?: string } }).navigator;
    const locale = nav?.language || Intl.DateTimeFormat().resolvedOptions().locale || 'es';
    const code = locale.toLowerCase().split(/[-_]/)[0];
    return isLanguage(code) ? code : 'es';
  } catch {
    return 'es';
  }
}

export const parseLanguage = (value: unknown): Language | null => (isLanguage(value) ? value : null);

// Idioma activo. Lo fija el store (AppStoreProvider) antes de dibujar la app, igual que el tema.
let current: Language = 'es';
export const setCurrentLanguage = (language: Language) => {
  current = language;
};
export const currentLanguage = () => current;
/** Locale para fechas y números (es-AR, en-US, pt-BR, fr-FR). */
export const currentLocale = () => LANGUAGE_INFO[current].locale;

/**
 * Texto traducido. Los {nombre} se reemplazan por params: t('ticketsIn', { name: 'Ticketek' }).
 * Para que la pantalla se actualice al cambiar de idioma, el componente tiene que usar useT()
 * (o useAppStore()); fuera de componentes, t() usa el idioma activo en ese momento.
 */
export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const text = dictionaries[current][key] ?? es[key] ?? key;
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}
