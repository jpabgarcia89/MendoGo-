import { t, type Language } from '../i18n';
import { catalogStory, catalogText } from './catalog';
import type { EventItem } from './events';
import { stories as storiesEs, type EventStory } from './stories';
import { en } from './translations/en';
import { fr } from './translations/fr';
import { pt } from './translations/pt';
import type { ContentPack } from './translations/types';

const packs: Record<Exclude<Language, 'es'>, ContentPack> = { en, pt, fr };

const place = (pack: ContentPack, text: string) => pack.places[text] ?? text;

/**
 * Evento en el idioma pedido. Se traducen los textos (título si corresponde, bajada, categoría,
 * descripción, lugar y nota del precio); fechas, direcciones, links y precios no cambian.
 * Si un evento no tiene traducción, se muestra en español.
 */
export function localizeEvent(event: EventItem, language: Language): EventItem {
  if (language === 'es') return event;
  const pack = packs[language];
  const text = catalogText(event.id, language) ?? pack.events[event.id];
  const instagram = event.ticketLabel?.match(/^Instagram de (.+)$/);
  const ticketLabel = instagram ? t('instagramOf', { name: instagram[1] }) : event.ticketLabel;
  if (!text) return { ...event, ticketLabel };
  return {
    ...event,
    title: text.title ?? event.title,
    subtitle: text.subtitle,
    category: text.category,
    description: text.description,
    venue: text.venue ?? event.venue,
    neighborhood: text.neighborhood ?? place(pack, event.neighborhood),
    price: event.price && text.priceNote ? { ...event.price, note: text.priceNote } : event.price,
    ticketLabel,
  };
}

/** Nota de Tendencia en el idioma pedido (o undefined si ese evento no tiene nota). */
export function localizedStory(eventId: string, language: Language): EventStory | undefined {
  const translated = catalogStory(eventId, language) ?? (language === 'es' ? undefined : packs[language].stories[eventId]);
  return translated ?? catalogStory(eventId, 'es') ?? storiesEs[eventId];
}
