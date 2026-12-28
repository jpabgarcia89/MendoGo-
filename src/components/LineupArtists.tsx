import { useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import { colors, font, getThemeMode, glass, themedStyles } from '../theme';
import { parseArtist, spotifyAppLink, spotifyWebUrl, SPOTIFY_GREEN, type LineupArtist } from '../utils/spotify';
import { t } from '../i18n';
import { Icon } from './Icon';
import { SpotifyEmbed } from './SpotifyEmbed';

// Identificador de la app que Spotify pide en sus links de contenido (atribución).
const APP_ID = 'com.mendogo.app';

/** Más nombres que éstos (p. ej. los 40 artistas de una muestra) quedan detrás de un botón. */
const VISIBLE_NAMES = 4;

/**
 * Lineup del evento. Con `spotify` (eventos de música), cada artista abre su perfil en Spotify y, si
 * tiene link, se puede escuchar en la app. Sin `spotify` (cocineros, coros escolares…), sólo se listan.
 */
export function LineupArtists({ lineup, spotify = true }: { lineup: string[]; spotify?: boolean }) {
  const artists = lineup.map(parseArtist).filter((artist) => artist.name);
  const [playing, setPlaying] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  // Un solo nombre de más se muestra directamente: el botón ocuparía lo mismo.
  const collapsible = artists.length > VISIBLE_NAMES + 1;
  const rest = collapsible ? artists.slice(VISIBLE_NAMES) : [];
  // Sin Spotify las filas no tienen acciones: el resto va junto en una sola card, un nombre al lado del otro.
  const asText = showAll && !spotify;
  const rows = collapsible && (!showAll || asText) ? artists.slice(0, VISIBLE_NAMES) : artists;

  return (
    <View style={styles.list}>
      {rows.map((artist) => (
        <ArtistRow
          key={artist.name}
          artist={artist}
          spotify={spotify}
          expanded={playing === artist.name}
          onTogglePlayer={() => setPlaying((current) => (current === artist.name ? null : artist.name))}
        />
      ))}
      {asText && rest.length ? (
        <View style={styles.row}>
          <View style={[styles.rowTop, styles.restTop]}>
            <View style={styles.artistIcon}>
              <Icon name="person" size={18} color={colors.primary} />
            </View>
            {/* El espacio duro deja el punto al final del renglón, nunca al principio del siguiente. */}
            <Text style={[styles.artistName, styles.restNames]}>{rest.map((artist) => artist.name).join('\u00A0· ')}</Text>
          </View>
        </View>
      ) : null}      {collapsible ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showAll }}
          onPress={() => setShowAll((current) => !current)}
          hitSlop={8}
          style={({ pressed }) => [styles.more, pressed && styles.pressed]}
        >
          <Text style={styles.moreText}>{showAll ? t('seeFewerNames') : t('seeMoreNames', { n: rest.length })}</Text>
        </Pressable>
      ) : null}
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
  restTop: {
    alignItems: 'flex-start',
  },
  // Centra el primer renglón con el ícono de 34.
  restNames: {
    lineHeight: 24,
    paddingVertical: 5,
  },
  more: {
    alignSelf: 'flex-start',
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  moreText: {
    color: colors.primary,
    fontFamily: font.bold,
    fontSize: 14,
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
