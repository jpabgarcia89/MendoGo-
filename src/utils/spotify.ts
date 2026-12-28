/**
 * Vinculación del lineup con Spotify (sin API key):
 *  - Cada línea del lineup puede ser "Nombre" o "Nombre | link de Spotify".
 *  - El link puede ser de un artista, un tema, un álbum o una playlist
 *    (https://open.spotify.com/artist/…, …/track/…, …/album/…, …/playlist/… o spotify:track:…).
 *  - Con link: se abre exactamente ese contenido y se puede escuchar con el reproductor embebido oficial.
 *  - Sin link: se abre la búsqueda de Spotify filtrada por artistas con el nombre exacto, así el perfil
 *    aparece primero (Spotify no puede saber con certeza a qué artista nos referimos).
 */
export type SpotifyKind = 'artist' | 'track' | 'album' | 'playlist';

export type SpotifyContent = { kind: SpotifyKind; id: string };

export type LineupArtist = {
  name: string;
  spotify?: SpotifyContent;
};

const CONTENT =
  /(?:open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?(artist|track|album|playlist)\/|spotify:(artist|track|album|playlist):)([A-Za-z0-9]{22})/;

/** Extrae tipo e ID de un link de Spotify (https://open.spotify.com/track/…?si=… o spotify:track:…). */
export function parseSpotifyLink(link?: string): SpotifyContent | undefined {
  const match = link ? CONTENT.exec(link.trim()) : null;
  if (!match) return undefined;
  return { kind: (match[1] ?? match[2]) as SpotifyKind, id: match[3] };
}

/** "Nombre | link" → { name, spotify } */
export function parseArtist(line: string): LineupArtist {
  const [rawName = '', ...rest] = line.split('|');
  const link = rest.join('|').trim();
  return { name: rawName.trim(), spotify: parseSpotifyLink(link) };
}

/** true si la línea trae un link pero no es un link de Spotify válido. */
export function hasInvalidSpotifyLink(line: string): boolean {
  const [, ...rest] = line.split('|');
  const link = rest.join('|').trim();
  return link.length > 0 && !parseSpotifyLink(link);
}

/** Página web canónica del contenido (sin parámetros: los "?si=…" a veces hacen que la app ignore el link). */
export function spotifyWebUrl(artist: LineupArtist): string {
  return artist.spotify
    ? `https://open.spotify.com/${artist.spotify.kind}/${artist.spotify.id}`
    : `https://open.spotify.com/search/${encodeURIComponent(artist.name)}/artists`;
}

/**
 * Link para abrir el contenido en la app de Spotify desde otra app, según la guía oficial de
 * Spotify ("Content Linking", Android e iOS): un link de spotify.link que lleva el contenido en
 * $deeplink_path / $canonical_url. Si Spotify está instalado abre ese artista o tema directamente;
 * si no, $fallback_url muestra la página web del contenido.
 */
export function spotifyAppLink(artist: LineupArtist, appId: string): string {
  const content = spotifyWebUrl(artist);
  const params = [
    `~campaign=${encodeURIComponent(appId)}`,
    `$deeplink_path=${encodeURIComponent(content)}`,
    `$canonical_url=${encodeURIComponent(content)}`,
    `$fallback_url=${encodeURIComponent(content)}`,
  ];
  return `https://spotify.link/content_linking?${params.join('&')}`;
}

/** Reproductor embebido oficial de Spotify para el contenido vinculado. */
export function spotifyEmbedUrl(content: SpotifyContent, dark: boolean): string {
  return `https://open.spotify.com/embed/${content.kind}/${content.id}?utm_source=generator${dark ? '&theme=0' : ''}`;
}

/** Alto del reproductor embebido: el de un tema es compacto; artista/álbum/playlist muestran lista. */
export function spotifyEmbedHeight(content: SpotifyContent): number {
  return content.kind === 'track' ? 80 : 152;
}

export const SPOTIFY_GREEN = '#1DB954';
