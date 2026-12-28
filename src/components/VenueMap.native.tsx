import { useEffect, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { colors, font, themedStyles } from '../theme';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';
import { mapsEmbedUrl, mapsSearchUrl, type VenueMapProps } from './venueMapUrls';

// Google sólo sirve el mapa embebido dentro de un <iframe>: si la WebView carga la URL directo,
// muestra "The Google Maps Embed API must be used in an iframe". Por eso se envuelve en una página.
const BASE_URL = 'https://mendogo.app/';
// Si el mapa no avisa que cargó en este tiempo (sin conexión, bloqueado), se muestra el respaldo.
const LOAD_TIMEOUT_MS = 12000;

// El iframe avisa a la app cuando terminó de cargar, así se saca el indicador de carga.
const mapHtml = (src: string) => `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>html,body{margin:0;padding:0;height:100%;overflow:hidden;background:transparent}
iframe{border:0;width:100%;height:100%;display:block}</style></head>
<body><iframe src="${src}" loading="eager" referrerpolicy="no-referrer-when-downgrade" allowfullscreen
onload="window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('map-loaded')"></iframe></body></html>`;

type MapState = 'loading' | 'ready' | 'failed';

/** Mapa real de Google Maps embebido (sin API key), interactivo: se puede mover y hacer zoom. */
export function VenueMap({ query, style }: VenueMapProps) {
  const { t } = useT();
  const embedUrl = mapsEmbedUrl(query);
  const [state, setState] = useState<MapState>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setState((current) => (current === 'loading' ? 'failed' : current)), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [embedUrl, attempt]);

  const openInMaps = () => void Linking.openURL(mapsSearchUrl(query)).catch(() => undefined);
  const onMessage = (event: WebViewMessageEvent) => {
    if (event.nativeEvent.data === 'map-loaded') setState('ready');
  };

  return (
    <View style={[styles.frame, style]}>
      {state !== 'failed' ? (
        <WebView
          key={attempt}
          source={{ html: mapHtml(embedUrl), baseUrl: BASE_URL }}
          // En Android una WebView dentro de un contenedor con bordes redondeados y recorte puede
          // quedar en blanco con aceleración por hardware; la opacidad 0.99 fuerza una capa propia.
          style={styles.web}
          containerStyle={styles.webContainer}
          originWhitelist={['*']}
          setSupportMultipleWindows={false}
          javaScriptEnabled
          domStorageEnabled
          thirdPartyCookiesEnabled
          sharedCookiesEnabled
          mixedContentMode="compatibility"
          // Permite mover el mapa con el dedo aunque esté dentro de la página que scrollea.
          nestedScrollEnabled
          onMessage={onMessage}
          onError={() => setState('failed')}
          onHttpError={() => setState('failed')}
          // Cualquier link que saque del mapa embebido (p. ej. "Ver mapa más grande") abre la app de Maps.
          onShouldStartLoadWithRequest={(request) => {
            const { url } = request;
            if (!request.isTopFrame || url === BASE_URL || url.startsWith('about:') || url.startsWith('data:')) {
              return true;
            }
            void Linking.openURL(url).catch(() => undefined);
            return false;
          }}
        />
      ) : null}
      {state === 'loading' ? (
        <View pointerEvents="none" style={styles.overlay}>
          <Icon name="map" size={28} color={colors.primary} />
          <Text style={styles.overlayText}>{t('loadingMap')}</Text>
        </View>
      ) : null}
      {state === 'failed' ? (
        <View style={styles.overlay}>
          <Icon name="location-on" size={30} color={colors.primary} />
          <Text style={styles.overlayText}>{t('mapFailed')}</Text>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={() => {
                setState('loading');
                setAttempt((n) => n + 1);
              }} style={styles.action}>
              <Text style={styles.actionText}>{t('retry')}</Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={openInMaps} style={[styles.action, styles.actionPrimary]}>
              <Text style={[styles.actionText, styles.actionTextPrimary]}>{t('openInGoogleMaps')}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  frame: { overflow: 'hidden', backgroundColor: colors.primarySoft },
  webContainer: { flex: 1, backgroundColor: 'transparent' },
  web: { flex: 1, backgroundColor: 'transparent', opacity: 0.99 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: colors.primarySoft,
  },
  overlayText: { color: colors.navy, fontFamily: font.medium, fontSize: 13, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  action: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  actionPrimary: { backgroundColor: colors.primaryFill },
  actionText: { color: colors.navy, fontFamily: font.semiBold, fontSize: 12 },
  actionTextPrimary: { color: colors.onPrimary },
}));
