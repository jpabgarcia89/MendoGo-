import { Linking, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { themedStyles } from '../theme';
import { spotifyEmbedHeight, spotifyEmbedUrl, type SpotifyContent } from '../utils/spotify';

export type SpotifyEmbedProps = { content: SpotifyContent; dark: boolean };

/** Reproductor oficial de Spotify (embed) dentro de la app. */
export function SpotifyEmbed({ content, dark }: SpotifyEmbedProps) {
  const url = spotifyEmbedUrl(content, dark);
  return (
    <View style={[styles.frame, { height: spotifyEmbedHeight(content) }]}>
      <WebView
        source={{ uri: url }}
        style={styles.web}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false}
        // Los links que salen del reproductor (abrir en Spotify, etc.) van a la app/web de Spotify.
        onShouldStartLoadWithRequest={(request) => {
          if (!request.isTopFrame || request.url.startsWith('https://open.spotify.com/embed')) return true;
          void Linking.openURL(request.url);
          return false;
        }}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  frame: { borderRadius: 14, overflow: 'hidden', backgroundColor: '#121212' },
  web: { flex: 1, backgroundColor: 'transparent' },
}));
