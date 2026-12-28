import type { ComponentRef } from 'react';
import type { ImageSourcePropType, View } from 'react-native';

/** Rectángulo y foto de la card al momento de tocarla (para la transición de zoom). */
export type HeroOrigin = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  /** Foto que mostraba la card (puede diferir del afiche, p. ej. en Tendencia). */
  source?: ImageSourcePropType;
};

let pending: { eventId: string; origin: HeroOrigin } | null = null;

/** Mide la foto tocada y la deja lista para que la pantalla del evento arranque el zoom desde ahí. */
export function captureHeroOrigin(
  eventId: string,
  view: ComponentRef<typeof View> | null,
  options: { radius: number; source?: ImageSourcePropType },
  then: () => void,
) {
  if (!view) {
    pending = null;
    then();
    return;
  }
  view.measureInWindow((x, y, width, height) => {
    pending =
      width > 0 && height > 0
        ? { eventId, origin: { x, y, width, height, radius: options.radius, source: options.source } }
        : null;
    then();
  });
}

/** Devuelve (una sola vez) el origen guardado para ese evento. */
export function takeHeroOrigin(eventId: string): HeroOrigin | null {
  if (pending?.eventId !== eventId) return null;
  const { origin } = pending;
  pending = null;
  return origin;
}
