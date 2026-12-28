import type { EventStory } from '../stories';

/** Textos traducibles de un evento (el resto: fechas, lugar, links, precios, es igual en todos los idiomas). */
export type EventText = {
  title?: string;
  subtitle: string;
  category: string;
  description: string;
  venue?: string;
  neighborhood?: string;
  /** Traducción de price.note. */
  priceNote?: string;
};

export type ContentPack = {
  /** Lugares que se repiten (p. ej. "Ciudad de Mendoza"), por texto en español. */
  places: Record<string, string>;
  events: Record<string, EventText>;
  stories: Record<string, EventStory>;
};
