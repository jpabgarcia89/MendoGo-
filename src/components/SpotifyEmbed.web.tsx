import { createElement } from 'react';
import { View } from 'react-native';
import { t } from '../i18n';
import { themedStyles } from '../theme';
import { spotifyEmbedHeight, spotifyEmbedUrl, type SpotifyContent } from '../utils/spotify';

export type SpotifyEmbedProps = { content: SpotifyContent; dark: boolean };

/** Reproductor oficial de Spotify (embed) dentro de la página. */
export function SpotifyEmbed({ content, dark }: SpotifyEmbedProps) {
  return (
    <View style={[styles.frame, { height: spotifyEmbedHeight(content) }]}>
      {createElement('iframe', {
        src: spotifyEmbedUrl(content, dark),
        title: t('spotifyPlayer'),
        loading: 'lazy',
        allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}

const styles = themedStyles(() => ({
  frame: { borderRadius: 14, overflow: 'hidden', backgroundColor: '#121212' },
}));
