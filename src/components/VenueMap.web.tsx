import { createElement } from 'react';
import { View } from 'react-native';
import { colors, themedStyles } from '../theme';
import { t } from '../i18n';
import { mapsEmbedUrl, type VenueMapProps } from './venueMapUrls';

/** Mapa real de Google Maps embebido (sin API key) para la dirección del evento. */
export function VenueMap({ query, style }: VenueMapProps) {
  return (
    <View style={[styles.frame, style]}>
      {createElement('iframe', {
        src: mapsEmbedUrl(query),
        title: t('mapOf', { place: query }),
        loading: 'lazy',
        referrerPolicy: 'no-referrer-when-downgrade',
        allowFullScreen: true,
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  frame: { overflow: 'hidden', backgroundColor: colors.primarySoft },
}));
