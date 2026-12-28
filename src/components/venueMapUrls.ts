import type { StyleProp, ViewStyle } from 'react-native';

export type VenueMapProps = {
  /** Lugar + dirección, p. ej. "Teatro Gran Rex, Av. Corrientes 857, CABA". */
  query: string;
  style?: StyleProp<ViewStyle>;
};

/** Mapa embebible de Google Maps. No requiere API key. */
export const mapsEmbedUrl = (query: string) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&hl=es&output=embed`;

/** Abre Google Maps (app o web) con la ruta desde la ubicación actual. URL oficial de Maps URLs. */
export const mapsDirectionsUrl = (query: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;

/** Busca el lugar en Google Maps (app o web). */
export const mapsSearchUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
