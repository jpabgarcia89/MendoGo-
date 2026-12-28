import { useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import { colors, font, getThemeMode, glass, themedStyles } from '../theme';
import { parseArtist, spotifyAppLink, spotifyWebUrl, SPOTIFY_GREEN, type LineupArtist } from '../utils/spotify';
import { t } from '../i18n';
import { Icon } from './Icon';
import { SpotifyEmbed } from './SpotifyEmbed';

// Identificador de la app que Spotify pide en sus links de contenido (atribución).
const APP_ID = 'com.mendogo.app';

/**
 * Lineup del evento. Con `spotify` (eventos de música), cada artista abre su perfil en Spotify y, si
 * tiene link, se puede escuchar en la app. Sin `spotify` (cocineros, coros escolares…), sólo se listan.
 */
export function LineupArtists({ lineup, spotify = true }: { lineup: string[]; spotify?: boolean }) {
  const artists = lineup.map(parseArtist).filter((artist) => artist.name);
  const [playing, setPlaying] = useState<string | null>(null);

  return (
    <View style={styles.list}>
      {artists.map((artist) => (
        <ArtistRow
          key={artist.name}
          artist={artist}
          spotify={spotify}
          expanded={playing === artist.name}
          onTogglePlayer={() => setPlaying((current) => (current === artist.name ? null : artist.name))}
        />
      ))}
    </View>
  );
}

function ArtistRow({
  artist,
  spotify,
  expanded,
  onTogglePlayer,
}: {
  artist: LineupArtist;
  spotify: boolean;
  expanded: boolean;
  onTogglePlayer: () => void;
}) {
  const openInSpotify = async () => {
    // En el teléfono: link oficial de Spotify para abrir ESE artista/tema en la app (no sólo la app);
    // si Spotify no está instalado, ese mismo link termina en la página web del contenido.
    const url = Platform.OS === 'web' ? spotifyWebUrl(artist) : spotifyAppLink(artist, APP_ID);
    try {
      await Linking.openURL(url);
    } catch (error) {
      try {
        await Linking.openURL(spotifyWebUrl(artist));
      } catch {
        console.error('Unable to open Spotify.', error);
        Alert.alert(t('spotifyOpenFailTitle'), t('spotifyOpenFailText', { name: artist.name }));
      }
    }
  };

  return (
    <View style={styles.row}>
      <View style={styles.rowTop}>
        <View style={styles.artistIcon}>
          <Icon name={spotify ? 'graphic-eq' : 'person'} size={18} color={colors.primary} />
        </View>
        <Text numberOfLines={1} style={styles.artistName}>
          {artist.name}
        </Text>
        {spotify && artist.spotify ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={expanded ? t('hidePlayerOf', { name: artist.name }) : t('listenHere', { name: artist.name })}
            onPress={onTogglePlayer}
            hitSlop={6}
            style={({ pressed }) => [styles.listenButton, expanded && styles.listenButtonActive, pressed && styles.pressed]}
          >
            <Icon name={expanded ? 'close' : 'headphones'} size={18} color={expanded ? colors.onPrimary : colors.navy} />
          </Pressable>
        ) : null}
        {spotify ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={t('openInSpotify', { name: artist.name })}
            onPress={() => void openInSpotify()}
            style={({ pressed }) => [styles.spotifyButton, pressed && styles.pressed]}
          >
            <Icon name="music-note" size={16} color="#000000" />
            <Text style={styles.spotifyLabel}>Spotify</Text>
          </Pressable>
        ) : null}
      </View>
      {spotify && expanded && artist.spotify ? (
        <SpotifyEmbed content={artist.spotify} dark={getThemeMode() === 'dark'} />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  list: {
    gap: 10,
  },
  row: {
    ...glass,
    borderRadius: 18,
    padding: 10,
    gap: 10,
    boxShadow: 'none',
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  artistIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  artistName: {
    flex: 1,
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  listenButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  listenButtonActive: {
    backgroundColor: colors.primaryFill,
  },
  // Verde Spotify con texto negro (combinación de la marca, buen contraste).
  spotifyButton: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: SPOTIFY_GREEN,
  },
  spotifyLabel: {
    color: '#000000',
    fontFamily: font.bold,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
}));
