import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ViewStyle,
} from 'react-native';
import { EVENT_THEMES, eventPalette, eventThemeKey, type EventThemeKey } from '../data/eventTheme';
import { flyers } from '../data/flyers';
import { storyFor } from '../data/stories';
import { eventImageSource, formatEventWhen, priceLabel, type EventItem } from '../data/events';
import { colors, font, themedStyles } from '../theme';
import { captureHeroOrigin } from '../utils/heroTransition';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, PhotoBlurScope } from './Glass';
import { t } from '../i18n';
import { Icon } from './Icon';
import Reanimated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

type ViewRef = ComponentRef<typeof View>;

/** Abre el evento midiendo antes la foto, para que el detalle haga zoom desde esa posición. */
const openEvent = (event: EventItem, image?: ViewRef | null, radius = 20, source?: ImageSourcePropType) =>
  captureHeroOrigin(event.id, image ?? null, { radius, source: source ?? eventImageSource(event) }, () =>
    router.push({ pathname: '/event/[id]', params: { id: event.id } }),
  );

/** Ilustración local detrás de la foto: es lo que se ve mientras la foto carga o si no hay conexión. */
function BackupArt({ event }: { event: EventItem }) {
  if (flyers[event.id] || !event.imageUrl) return null;
  return <Image source={event.image} resizeMode="cover" style={styles.photoFill} />;
}

export function EventPosterCard({ event, fill = false }: { event: EventItem; fill?: boolean }) {
  const imageRef = useRef<ViewRef | null>(null);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('seeEventA11y', { title: event.title, subtitle: event.subtitle })}
      onPress={() => openEvent(event, imageRef.current, POSTER_RADIUS)}
      // En el carrusel (fill) la card no se achica ni se transparenta al tocarla: dejaba asomar el fondo
      // del contenedor de la sombra como un recuadro de otro color. Ahí se oscurece por dentro.
      style={({ pressed }) => [fill && styles.fill, pressed && !fill && styles.pressed]}
    >
      {({ pressed }) => (
      /* Foto a sangre, sin marco; el texto va encima en un recuadro de vidrio que desenfoca la foto */
      <View ref={imageRef} collapsable={false} style={[styles.posterCard, fill && styles.fillBox]}>
        <PhotoBlurScope
          style={styles.photoFill}
          background={
            <>
              <BackupArt event={event} />
              <Image source={eventImageSource(event)} resizeMode="cover" style={styles.photoFill} />
              <LinearGradient
                colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.05)', 'rgba(0,0,0,0.45)']}
                locations={[0, 0.55, 1]}
                style={styles.photoFill}
              />
            </>
          }
        >
          <View style={[styles.categoryPill, styles.photoChip, { backgroundColor: eventPalette(event).fill }]}>
            <Text numberOfLines={1} style={styles.categoryPillText}>
              {event.category}
            </Text>
          </View>
          <GlassCard style={styles.photoLabel} intensity={40} tone="photo">
            <Text numberOfLines={1} style={styles.posterTitle}>
              {event.title}
            </Text>
            <Text numberOfLines={1} style={styles.posterSubtitle}>
              {event.subtitle}
            </Text>
            <View style={styles.posterMetaRow}>
              <Text numberOfLines={1} style={styles.posterMeta}>
                {formatEventWhen(event)}
              </Text>
              {priceLabel(event) ? <Text style={styles.posterMeta}>{priceLabel(event)}</Text> : null}
            </View>
          </GlassCard>
        </PhotoBlurScope>
        {fill && pressed ? <View pointerEvents="none" style={[styles.photoFill, styles.pressedShade]} /> : null}
      </View>
      )}
    </Pressable>
  );
}

const POSTER_RADIUS = 26;
const LIST_CARD_HEIGHT = 156;
const LIST_SLOT_WIDTH = Math.round(LIST_CARD_HEIGHT * 0.8); // proporción media de los afiches
const CARD_WIDTH = 236;
const CARD_GAP = 8;
const ITEM_SIZE = CARD_WIDTH + CARD_GAP;
// Todas las cards tienen el tamaño de la central y se achican con escala: así la animación usa sólo
// transformaciones, que corren en el hilo nativo (fluidas aunque JS esté ocupado). Antes se animaban
// ancho y alto, que obligan a recalcular el layout en JS en cada cuadro y en Android se trababa.
const POSTER_MAX_HEIGHT = 370;
const FOCUS_CARD_WIDTH = 292;
// Posiciones relativas al centro, en cards: -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2.
const STEPS = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
// Escala: central 100 %, vecinas ~71 % y extremos ~63 % (mismo tamaño visual que antes).
// A mitad de camino la card que entra todavía es chica y crece recién al llegar al centro.
const SCALES = [0.63, 0.67, 0.71, 0.78, 1, 0.78, 0.71, 0.67, 0.63];
// Desplazamiento lateral. En reposo las laterales se esconden detrás de la central (hacia el centro);
// a mitad de camino las dos cards que se cruzan se abren hacia los costados, así no se tocan justo
// cuando cambia cuál va adelante, y la que entra llega al centro "por afuera".
const SHIFTS = [-118, -83, -48, 30, 0, -30, 48, 83, 118];
// Las laterales quedan casi opacas (si fueran translúcidas la sombra de la central se perdería)
// y se oscurecen un poco: así la central se despega hacia adelante.
const OPACITIES = [0.7, 0.85, 1, 1, 1, 1, 1, 0.85, 0.7];
const DIMS = [0.42, 0.31, 0.2, 0.1, 0, 0.1, 0.2, 0.31, 0.42];
// Lugar libre alrededor de las cards dentro del carrusel: la sombra se desvanece del todo antes del
// borde (un ScrollView horizontal recorta lo que se sale y quedaba una línea recta en el fondo).
const CAROUSEL_SHADOW_ROOM = 76;
const GLOW_BLUR = 48;
const GLOW_OPACITY = 0.42;
const THEME_KEYS: EventThemeKey[] = ['fiesta', 'bodega', 'familia'];
const webSnapContainer = (Platform.OS === 'web' ? { scrollSnapType: 'x mandatory' } : {}) as ViewStyle;
const webSnapItem = (Platform.OS === 'web' ? { scrollSnapAlign: 'center' } : {}) as ViewStyle;

/** Carrete con zoom: la card centrada a tamaño completo, las laterales levemente más chicas. */
export function EventCarousel({
  events,
  onActiveChange,
}: {
  events: EventItem[];
  /** Avisa qué card quedó al centro (índice en `events`), p. ej. para teñir el fondo con su tema. */
  onActiveChange?: (index: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const [scrollX] = useState(() => new Animated.Value(0));
  const scrollRef = useRef<ComponentRef<typeof Animated.ScrollView> | null>(null);
  const sidePadding = Math.max(0, (width - CARD_WIDTH) / 2);
  // Card más cercana al centro: va por encima de las demás (las otras se apilan detrás según distancia).
  // Cambia a mitad de camino, cuando las dos cards que se cruzan están abiertas y no se tocan.
  const [active, setActive] = useState(0);
  const [onScroll] = useState(() =>
    Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
      useNativeDriver: true,
      listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const index = Math.round(e.nativeEvent.contentOffset.x / ITEM_SIZE);
        setActive((current) => (current === index ? current : index));
      },
    }),
  );
  // Si cambia la lista (búsqueda), vuelve a la primera card. El evento de scroll que dispara
  // scrollTo actualiza la card activa.
  const listKey = events.map((event) => event.id).join('|');
  useEffect(() => {
    onActiveChange?.(Math.min(active, events.length - 1));
  }, [active, events.length, onActiveChange]);
  // Resplandor con el color del tema de la card central (fiesta, bodega o familia). Hay una capa por
  // tema y su opacidad sigue al scroll en el hilo nativo: el color se funde de un tema al otro.
  const glowOpacity = useMemo(() => {
    const themes = events.map((event) => eventThemeKey(event));
    const layer = (key: EventThemeKey) =>
      themes.length < 2
        ? themes[0] === key
          ? GLOW_OPACITY
          : 0
        : scrollX.interpolate({
            inputRange: themes.map((_, i) => i * ITEM_SIZE),
            outputRange: themes.map((theme) => (theme === key ? GLOW_OPACITY : 0)),
            extrapolate: 'clamp',
          });
    return { fiesta: layer('fiesta'), bodega: layer('bodega'), familia: layer('familia') };
    // listKey resume la lista: se recalcula sólo si cambian los eventos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listKey, scrollX]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [listKey]);

  return (
    <View style={styles.carousel} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {/* Resplandor detrás de la card central. El desenfoque se aplica a un contenedor más grande que
          el óvalo: en Android el blur se recorta a los bordes de la vista y dejaba cortes rectos. */}
      <View pointerEvents="none" style={styles.carouselGlowArea}>
        {THEME_KEYS.map((key) => (
          <Animated.View
            key={key}
            style={[styles.carouselGlow, { backgroundColor: EVENT_THEMES[key].glow, opacity: glowOpacity[key] }]}
          />
        ))}
      </View>
      {width > 0 ? (
        <Animated.ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          // Con principio y fin, pero con inercia: un deslizamiento fuerte recorre varias cards seguidas
          // y frena con la card más cercana centrada (antes avanzaba de a una).
          snapToInterval={ITEM_SIZE}
          decelerationRate="normal"
          scrollEventThrottle={16}
          style={webSnapContainer}
          contentContainerStyle={[styles.carouselContent, { paddingHorizontal: sidePadding }]}
          // Driver nativo: escala, posición y opacidad se calculan en el hilo de la interfaz.
          onScroll={onScroll}
        >
          {events.map((event, index) => {
            const inputRange = STEPS.map((offset) => (index + offset) * ITEM_SIZE);
            const at = <T extends number | string>(outputRange: T[]) =>
              scrollX.interpolate<T>({ inputRange, outputRange, extrapolate: 'clamp' });
            const zIndex = events.length - Math.abs(index - active);
            return (
              <Animated.View
                key={event.id}
                style={[
                  styles.carouselItem,
                  webSnapItem,
                  index < events.length - 1 && { marginRight: CARD_GAP },
                  {
                    zIndex,
                    opacity: at(OPACITIES),
                    // Sólo transformaciones 2D: una perspectiva 3D rompía el desenfoque del vidrio de las cards.
                    transform: [{ translateX: at(SHIFTS) }, { scale: at(SCALES) }],
                  },
                ]}
              >
                {/* La sombra va en un contenedor sin recorte: en Android el overflow de la foto la ocultaba. */}
                <Animated.View style={[styles.carouselCardGrow, styles.carouselShadow]}>
                  <EventPosterCard event={event} fill />
                  <Animated.View pointerEvents="none" style={[styles.carouselDim, { opacity: at(DIMS) }]} />
                </Animated.View>
              </Animated.View>
            );
          })}
        </Animated.ScrollView>
      ) : null}
    </View>
  );
}

export function EventListCard({ event }: { event: EventItem }) {
  const imageRef = useRef<ViewRef | null>(null);
  // Mismo ancho para todas las cards (simetría). El afiche se ve completo ("contain") y el sobrante
  // se rellena con la misma imagen desenfocada, así no aparecen franjas ni marcos.
  const slotWidth = LIST_SLOT_WIDTH;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('seeEventA11y', { title: event.title, subtitle: event.subtitle })}
      onPress={() => openEvent(event, imageRef.current, POSTER_RADIUS)}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {/* Foto completa sin marco a la izquierda; el texto va sobre vidrio que desenfoca la misma foto */}
      <View style={styles.listCard}>
        <PhotoBlurScope
          style={styles.photoFill}
          background={
            <>
              <BackupArt event={event} />
              <Image source={eventImageSource(event)} resizeMode="cover" style={styles.photoFill} />
            </>
          }
        >
          <View ref={imageRef} collapsable={false} style={[styles.listImageSlot, { width: slotWidth }]}>
            <BackupArt event={event} />
            <Image source={eventImageSource(event)} resizeMode="cover" blurRadius={18} style={styles.photoFill} />
            <View style={[styles.photoFill, styles.listSlotTint]} />
            <Image source={eventImageSource(event)} resizeMode="contain" style={styles.photoFill} />
          </View>
          <GlassCard style={[styles.listGlass, { left: slotWidth }]} intensity={60} tone="photo">
            <View style={[styles.categoryPill, { backgroundColor: eventPalette(event).fill }]}>
              <Text style={styles.categoryPillText}>{event.category}</Text>
            </View>
            <Text numberOfLines={1} style={styles.posterTitle}>
              {event.title}
            </Text>
            <Text numberOfLines={1} style={styles.posterSubtitle}>
              {event.subtitle}
            </Text>
            <Text style={styles.listMeta}>
              {formatEventWhen(event)}
            </Text>
            {priceLabel(event) ? <Text style={styles.listPrice}>{priceLabel(event)}</Text> : null}
          </GlassCard>
        </PhotoBlurScope>
      </View>
    </Pressable>
  );
}

/** Abre la nota del evento (Tendencia), con el mismo zoom desde la foto de la card. */
const openStory = (event: EventItem, image: ViewRef | null, source: ImageSourcePropType) =>
  captureHeroOrigin(event.id, image, { radius: POSTER_RADIUS, source }, () =>
    router.push({ pathname: '/story/[id]', params: { id: event.id } }),
  );

/**
 * Card de Tendencia: a diferencia de Eventos, invita a leer. Sobre la foto va una línea con el
 * evento y la fecha, el título de la nota, una bajada corta y "Leer la nota".
 */
export function TrendCard({
  event,
  title,
  subtitle,
  fill = false,
}: {
  event: EventItem;
  /** Título de la nota. */
  title: string;
  /** Evento y fecha (línea chica sobre el título). */
  subtitle: string;
  /** Ocupa el alto del contenedor (lo usa <TrendList> para animar el alto). */
  fill?: boolean;
}) {
  const imageRef = useRef<ViewRef | null>(null);
  const story = storyFor(event);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('readStoryA11y', { title })}
      onPress={() => openStory(event, imageRef.current, trendSource(event))}
      style={({ pressed }) => [fill && styles.fill, pressed && styles.pressed]}
    >
      {/* La sombra va en un contenedor sin overflow: en Android el recorte de la foto la ocultaba. */}
      <View style={[styles.trendShadow, fill && styles.fill]}>
        <View ref={imageRef} collapsable={false} style={[styles.trendCard, fill && styles.fill]}>
          <BackupArt event={event} />
          <Image source={trendSource(event)} resizeMode="cover" style={styles.photoFill} />
          {/* Degradé para que el texto se lea sobre cualquier foto, sin recuadro encima. */}
          <LinearGradient
            colors={['rgba(8,10,24,0)', 'rgba(8,10,24,0.55)', 'rgba(8,10,24,0.9)']}
            locations={[0.15, 0.5, 1]}
            style={styles.photoFill}
          />
          <View style={styles.trendCopy}>
            <Text numberOfLines={1} style={styles.trendKicker}>
              {subtitle}
            </Text>
            <Text numberOfLines={2} style={styles.trendTitle}>
              {title}
            </Text>
            <Text numberOfLines={3} style={styles.trendTeaser}>
              {story.teaser}
            </Text>
            <View style={styles.trendCta}>
              <Text style={styles.trendCtaText}>{t('readStory')}</Text>
              <Icon name="arrow-forward" size={16} color="#FFFFFF" />
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

// Tendencia usa el flyer o la foto del evento; el arte apaisado queda sólo si no hay ninguno.
const trendSource = (event: EventItem) =>
  flyers[event.id] || event.imageUrl ? eventImageSource(event) : event.trendImage;

const TREND_HEIGHT = 250; // más alta que antes: lleva título, bajada y "Leer la nota"
const TREND_FOCUS_HEIGHT = 340; // la card en primer plano se estira y deja ver más la foto
const TREND_GAP = 20;
const TREND_SIDE_SCALE = 0.92;
const TREND_UPWARD_SHARE = 0.5; // parte del crecimiento que sube por encima del margen superior
const TREND_UPWARD_PX = Math.round((TREND_FOCUS_HEIGHT - TREND_HEIGHT) * TREND_UPWARD_SHARE);
// La primera card crece sólo hacia abajo: así no hace falta dejar un margen arriba de la lista y el
// título "Tendencia" queda a la misma distancia de su card que "Eventos" de la suya.
// Ojo: la cuenta va inline dentro de los worklets (index === 0 ? 0 : TREND_UPWARD_PX). Llamar a una
// función auxiliar desde useAnimatedStyle cerraba la app al abrir en el build de release (1.3.x):
// "[Worklets] Tried to synchronously call a Remote Function".
// Al llegar al final de la página la última card tiene que quedar en foco con holgura (no sólo en el
// último píxel): con el rebote del scroll o el redondeo del teléfono, si no, nunca llegaba a crecer.
const TREND_END_MARGIN = Math.round((TREND_HEIGHT + TREND_GAP) * 0.35);

/**
 * Tendencia con zoom vertical: el zoom sigue al scroll y la card en foco (la más cercana al
 * centro de la pantalla) se estira de forma continua, acompañando al scroll: crece a medida que se
 * acerca a la línea de foco y se achica al alejarse. Todo (alto, empuje de las demás y zoom) se
 * calcula con Reanimated en el hilo de la interfaz, sin pasar por JS en cada cuadro.
 * Las posiciones se calculan con el alto base para que no haya saltos.
 */
export function TrendList({
  events,
  scrollY,
  maxScroll = null,
  titleFor,
  subtitleFor,
}: {
  events: EventItem[];
  /** Desplazamiento vertical de la página (valor compartido de Reanimated, vive en el hilo de la interfaz). */
  scrollY: SharedValue<number>;
  /** Scroll máximo de la página: permite que la última card también llegue a quedar en foco. */
  maxScroll?: number | null;
  titleFor: (event: EventItem) => string;
  subtitleFor: (event: EventItem) => string;
}) {
  const { height: viewport } = useWindowDimensions();
  const listRef = useRef<ViewRef | null>(null);
  // Arriba del todo de la lista, en coordenadas del contenido scrolleable (se mide al montar).
  const [listTop, setListTop] = useState<number | null>(null);
  const count = events.length;
  const focusLine = viewport * 0.45; // punto de la pantalla donde la card queda "en primer plano"
  const step = TREND_HEIGHT + TREND_GAP;
  // Centro de cada card (alto base) en coordenadas del contenido.
  const ready = listTop !== null;
  const cardsTop = listTop ?? 0;

  // Si la página termina antes de que la última card llegue a la línea de foco, en el último tramo
  // del scroll la línea baja (1 px por px scrolleado) hasta pasarla un poco justo al llegar al final.
  const lastCenter = cardsTop + (count - 1) * step + TREND_HEIGHT / 2;
  const endLine = maxScroll === null || listTop === null ? focusLine : lastCenter + TREND_END_MARGIN - maxScroll;
  const endZone = Math.max(0, endLine - focusLine); // largo del tramo final
  const endStart = (maxScroll ?? 0) - endZone; // scroll donde empieza a bajar la línea

  // Crecimiento de cada card (0 = base, 1 = en foco), según qué tan cerca está su centro de la línea
  // de foco: crece y se achica de forma continua con el scroll. Entre dos cards vecinas el crecimiento
  // se reparte (siempre suma 1), así el alto total de la lista no cambia y la página no salta.
  const grows = useDerivedValue(() => {
    const values: number[] = [];
    const value = scrollY.value;
    const line = focusLine + (endZone > 0 ? Math.min(endZone, Math.max(0, value - endStart)) : 0);
    const focus = value + line;
    for (let i = 0; i < count; i += 1) {
      if (!ready) {
        values.push(0);
        continue;
      }
      const center = cardsTop + i * step + TREND_HEIGHT / 2;
      // La última card queda grande al llegar al final de la página.
      const near = i === count - 1 && focus > center ? 1 : Math.min(1, Math.max(0, 1 - Math.abs(focus - center) / step));
      values.push(near * near * (3 - 2 * near)); // suavizado: arranca y termina despacio
    }
    return values;
  }, [ready, focusLine, endZone, endStart, cardsTop, step, count]);

  const measure = () =>
    listRef.current?.measureInWindow((_x, y) => {
      const top = y + scrollY.value;
      setListTop((current) => (current !== null && Math.abs(current - top) < 1 ? current : top));
    });

  return (
    <View
      ref={listRef}
      collapsable={false}
      onLayout={measure}
      style={styles.trendList}
    >
      {events.map((event, index) => {
        let zoom: TrendZoom | null = null;
        if (ready) {
          // Scroll en el que esta card cruza la línea de foco (en el tramo final la línea también se
          // mueve, así que se cruzan al doble de velocidad: rango a la mitad).
          const center = cardsTop + index * step + TREND_HEIGHT / 2;
          const inEnd = endZone > 0 && center - focusLine > endStart;
          const focusedAt = inEnd ? (center - focusLine + endStart) / 2 : center - focusLine;
          const range = inEnd ? step / 2 : step;
          // La última card no vuelve a achicarse después del foco: ahí termina la página.
          const isLast = index === count - 1;
          zoom = {
            input: [focusedAt - range, focusedAt, focusedAt + range],
            output: [TREND_SIDE_SCALE, 1, isLast ? 1 : TREND_SIDE_SCALE],
          };
        }
        return (
          <TrendItem key={event.id} index={index} grows={grows} scrollY={scrollY} zoom={zoom}>
            <TrendCard event={event} title={titleFor(event)} subtitle={subtitleFor(event)} fill />
          </TrendItem>
        );
      })}
      <TrendFiller grows={grows} />
    </View>
  );
}

type TrendZoom = { input: number[]; output: number[] };

/**
 * Como la primera card no crece hacia arriba, ocupa más lugar en la lista que las demás al estar en
 * foco. Este relleno al final compensa esa diferencia para que el alto total no cambie con el scroll.
 */
function TrendFiller({ grows }: { grows: SharedValue<number[]> }) {
  const style = useAnimatedStyle(() => ({
    height: TREND_UPWARD_PX * (grows.value.length > 1 ? 1 - (grows.value[0] ?? 0) : 0),
    marginTop: -TREND_GAP,
  }));
  return <Reanimated.View pointerEvents="none" style={style} />;
}

function TrendItem({
  index,
  grows,
  scrollY,
  zoom,
  children,
}: {
  index: number;
  grows: SharedValue<number[]>;
  scrollY: SharedValue<number>;
  zoom: TrendZoom | null;
  children: React.ReactNode;
}) {
  const extra = TREND_FOCUS_HEIGHT - TREND_HEIGHT;
  // El espacio que ocupa en la lista crece solo la parte "hacia abajo"; la card se ancla abajo y su
  // borde superior sube por encima del margen. Las cards de arriba suben tanto como crece hacia
  // arriba cualquier card de abajo en foco: así ninguna queda tapada.
  const slotStyle = useAnimatedStyle(() => {
    const values = grows.value;
    const grow = values[index] ?? 0;
    let below = 0;
    // Toda card salvo la primera (i >= 1 siempre acá) crece TREND_UPWARD_PX hacia arriba.
    for (let i = index + 1; i < values.length; i += 1) below += TREND_UPWARD_PX * (values[i] ?? 0);
    const ownUpward = index === 0 ? 0 : TREND_UPWARD_PX;
    return {
      height: TREND_HEIGHT + (extra - ownUpward) * grow,
      zIndex: grow > 0.5 ? 2 : 1,
      transform: [{ translateY: -below }],
    };
  });
  const cardStyle = useAnimatedStyle(() => {
    const grow = grows.value[index] ?? 0;
    const scale = zoom ? interpolate(scrollY.value, zoom.input, zoom.output, Extrapolation.CLAMP) : 1;
    return { height: TREND_HEIGHT + extra * grow, transform: [{ scale }] };
  });

  return (
    <Reanimated.View style={[styles.trendSlot, slotStyle]}>
      <Reanimated.View style={[styles.trendGrow, cardStyle]}>{children}</Reanimated.View>
    </Reanimated.View>
  );
}

const styles = themedStyles(() => ({
  posterCard: {
    width: CARD_WIDTH,
    height: 340,
    borderRadius: POSTER_RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
    boxShadow: '0px 22px 40px -14px rgba(10,12,30,0.45), 0px 6px 14px -6px rgba(10,12,30,0.25)',
  },
  photoFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  // Vidrio sobre foto: tinte oscuro translúcido + texto claro, igual en modo claro y oscuro.
  photoChip: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  // Pastilla de categoría sobre foto: violeta de acento + texto blanco en negrita (legible en cualquier foto).
  categoryPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(91,76,240,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    boxShadow: '0px 4px 10px -2px rgba(40,30,140,0.45), inset 0px 1px 1px 0px rgba(255,255,255,0.35)',
    marginBottom: 4,
  },
  categoryPillText: {
    color: '#FFFFFF',
    fontFamily: font.bold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  photoLabel: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: 'rgba(18,20,34,0.30)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderTopColor: 'rgba(255,255,255,0.45)',
    borderLeftColor: 'rgba(255,255,255,0.3)',
    boxShadow: '0px 8px 20px -8px rgba(0,0,0,0.35)',
  },
  posterTitle: {
    color: '#FFFFFF',
    fontFamily: font.bold,
    fontSize: 20,
  },
  posterSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontFamily: font.medium,
    fontSize: 13,
    marginTop: -2,
  },
  posterMetaRow: {
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  posterMeta: {
    color: 'rgba(255,255,255,0.78)',
    fontFamily: font.medium,
    fontSize: 11,
  },
  carousel: {
    marginHorizontal: -16,
    // Lugar extra para que la sombra no quede cortada; los márgenes negativos lo compensan.
    marginTop: -CAROUSEL_SHADOW_ROOM,
    marginBottom: -CAROUSEL_SHADOW_ROOM,
    justifyContent: 'center',
  },
  carouselCardGrow: {
    width: FOCUS_CARD_WIDTH,
    height: '100%',
  },
  // Sombra hacia los costados y hacia abajo: separa cada card de la que tiene detrás y del fondo.
  carouselShadow: {
    borderRadius: POSTER_RADIUS,
    // Oscuro como las fotos: si asoma un borde (redondeo, escala del carrusel) no se ve como línea clara.
    backgroundColor: 'rgb(8,10,22)',
    boxShadow:
      '0px 26px 44px -10px rgba(6,8,20,0.6), 0px 0px 36px 10px rgba(6,8,20,0.55), 0px 0px 10px 1px rgba(6,8,20,0.45)',
  },
  carouselDim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: POSTER_RADIUS,
    backgroundColor: 'rgb(8,10,22)',
  },
  carouselGlowArea: {
    position: 'absolute',
    alignSelf: 'center',
    width: CARD_WIDTH * 1.25 + GLOW_BLUR * 6,
    height: 300 + GLOW_BLUR * 6,
    alignItems: 'center',
    justifyContent: 'center',
    filter: `blur(${GLOW_BLUR}px)`,
  } as ViewStyle,
  carouselGlow: {
    position: 'absolute',
    width: CARD_WIDTH * 1.25,
    height: 300,
    borderRadius: 150,
  },
  carouselContent: {
    minHeight: POSTER_MAX_HEIGHT + 34 + CAROUSEL_SHADOW_ROOM * 2,
    paddingTop: 8 + CAROUSEL_SHADOW_ROOM,
    paddingBottom: 26 + CAROUSEL_SHADOW_ROOM,
    alignItems: 'center',
  },
  carouselItem: {
    width: CARD_WIDTH,
    height: POSTER_MAX_HEIGHT,
    alignItems: 'center',
  },
  listCard: {
    height: LIST_CARD_HEIGHT,
    borderRadius: POSTER_RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
    boxShadow: '0px 18px 36px -14px rgba(10,12,30,0.4)',
  },
  listSlotTint: {
    backgroundColor: 'rgba(10,12,24,0.25)',
  },
  listImageSlot: {
    overflow: 'hidden',
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
  },
  // Vidrio sobre los dos tercios derechos: desenfoca la continuación de la foto.
  listGlass: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'center',
    borderRadius: 0,
    borderWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(18,20,34,0.42)',
    boxShadow: 'none',
  },
  listMeta: {
    color: 'rgba(255,255,255,0.78)',
    fontFamily: font.regular,
    fontSize: 12,
    marginTop: 6,
  },
  listPrice: {
    color: '#FFFFFF',
    fontFamily: font.semiBold,
    fontSize: 13,
  },
  fill: {
    flex: 1,
  },
  fillBox: {
    width: '100%',
    height: '100%',
  },
  trendList: {
    gap: TREND_GAP,
  },
  trendSlot: {
    height: TREND_HEIGHT,
  },
  trendGrow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: TREND_HEIGHT,
  },
  trendShadow: {
    height: TREND_HEIGHT,
    borderRadius: POSTER_RADIUS,
    backgroundColor: colors.primarySoft,
    // Profundidad: sombra amplia y difusa + una de contacto más corta.
    boxShadow: '0px 22px 34px -16px rgba(10,12,30,0.55), 0px 6px 12px -6px rgba(10,12,30,0.35)',
  },
  trendCard: {
    height: TREND_HEIGHT,
    borderRadius: POSTER_RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  trendCopy: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 16,
    gap: 4,
  },
  trendKicker: {
    color: 'rgba(255,255,255,0.78)',
    fontFamily: font.semiBold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  trendTitle: {
    color: '#FFFFFF',
    fontFamily: font.bold,
    fontSize: 20,
    lineHeight: 25,
  },
  trendTeaser: {
    color: 'rgba(255,255,255,0.9)',
    fontFamily: font.regular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  trendCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  trendCtaText: {
    color: '#FFFFFF',
    fontFamily: font.semiBold,
    fontSize: 12.5,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  pressedShade: {
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
}));
