import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Easing,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassBackdrop, GlassCard } from '../../components/Glass';
import { Icon } from '../../components/Icon';
import { LineupArtists } from '../../components/LineupArtists';
import { AppHeader, Button, Page, SectionTitle } from '../../components/ui';
import { currentLanguage, t } from '../../i18n';
import { useT } from '../../i18n/useT';
import { eventGroup, groupLabel, eventImageSource, formatEventWhen, formatPrice, isInquiryOnly, priceLabel, type EventItem } from '../../data/events';
import { eventPalette, type EventPalette } from '../../data/eventTheme';
import { storyFor } from '../../data/stories';
import { useAppStore } from '../../state/store';
import { addEventToCalendar } from '../../utils/calendar';
import { takeHeroOrigin } from '../../utils/heroTransition';
import { colors, font, spacing, glass, themedStyles } from '../../theme';

const useNative = Platform.OS !== 'web';
type ScrollViewRef = ComponentRef<typeof ScrollView>;
const HERO_RATIO = 0.5; // la foto cubre la mitad superior de la pantalla
const SHEET_OVERLAP = 0; // el panel arranca justo donde termina la foto: sin franja gris encima
const WIDE_BREAKPOINT = 700; // tablets / web de escritorio
/**
 * Pantalla del evento. Con mode "detalle" (desde Eventos) muestra los datos para ir: fecha, lugar,
 * lineup y entradas. Con mode "nota" (desde Tendencia) cuenta el evento en una nota, con un resumen
 * de datos y el acceso a la ficha. Las dos comparten la foto y el zoom desde la card.
 */
// Paleta del tema del evento (fiesta, bodega o familia) para las piezas de esta pantalla.
const AccentContext = createContext<EventPalette | null>(null);
const useAccent = () => useContext(AccentContext);

export function EventScreen({ mode = 'detalle' }: { mode?: 'detalle' | 'nota' }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { events, favorites, toggleFavorite, user } = useAppStore();
  useT(); // vuelve a dibujar al cambiar el idioma
  const event = events.find((item) => item.id === id);
  const [selectedTierId, setSelectedTierId] = useState(event?.tiers[0]?.id ?? '');
  const selectedTier = event?.tiers.find((tier) => tier.id === selectedTierId) ?? event?.tiers[0];
  const [calendarBusy, setCalendarBusy] = useState(false);
  const [calendarMessage, setCalendarMessage] = useState('');

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Ancho real del área de la foto (se mide en pantalla: responde a rotación / cambio de ventana).
  const [heroWidth, setHeroWidth] = useState(width);
  const isWide = heroWidth >= WIDE_BREAKPOINT;
  const heroHeight = Math.round(isWide ? Math.min(height * 0.62, 620) : height * HERO_RATIO);
  // La foto siempre cubre todo el marco (sin bandas arriba ni abajo).
  const posterSource = event ? eventImageSource(event) : undefined;
  // Origen de la foto tocada (si se llegó desde una card); si no, un zoom suave desde el centro.
  const [origin] = useState(() => takeHeroOrigin(id ?? ''));

  const [progress] = useState(() => new Animated.Value(0));
  const [scrollY] = useState(() => new Animated.Value(0));

  useEffect(() => {
    // Espera un fotograma para que se dibuje la foto en la posición de la card antes de expandirla.
    const frameId = requestAnimationFrame(() => {
      Animated.timing(progress, {
        toValue: 1,
        duration: origin ? 650 : 420,
        easing: Easing.bezier(0.32, 0.72, 0, 1),
        useNativeDriver: false, // anima tamaño y posición del marco de la foto
      }).start();
    });
    return () => cancelAnimationFrame(frameId);
  }, [origin, progress]);

  // Zoom inverso al volver: la foto vuelve a la card de origen y el fondo se desvanece dejando ver
  // la pantalla anterior; recién ahí se cierra. Lo usan la flecha y el botón/gesto atrás de Android.
  const scrollRef = useRef<ScrollViewRef | null>(null);
  const scrollNow = useRef(0);
  const closing = useRef(false);
  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      scrollNow.current = value;
    });
    return () => scrollY.removeListener(id);
  }, [scrollY]);
  const zoomOut = (done: () => void) => {
    if (closing.current) return;
    closing.current = true;
    const scrolled = scrollNow.current > 4;
    // Si se había scrolleado, primero vuelve arriba para que la foto quede alineada con la card.
    if (scrolled) scrollRef.current?.scrollTo({ y: 0, animated: true });
    progress.stopAnimation();
    Animated.timing(progress, {
      toValue: 0,
      delay: scrolled ? 260 : 0,
      duration: origin ? 560 : 360,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: false,
    }).start(done);
  };
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));
  // En el teléfono, router.back() pasa por usePreventRemove (que hace el zoom); en la web, directo.
  const goBack = () => (Platform.OS === 'web' ? zoomOut(leave) : leave());
  // Atrás del sistema (Android). En la web no se usa: el hook bloquearía también recargar la página.
  const [guardBack, setGuardBack] = useState(Platform.OS !== 'web');
  usePreventRemove(guardBack, ({ repeat }) =>
    zoomOut(() => {
      setGuardBack(false);
      repeat();
    }),
  );

  if (!event) {
    return (
      <Page header={<AppHeader back />}>
        <Text style={styles.missingTitle}>{t('eventNotFound')}</Text>
        <Button label={t('backToEvents')} onPress={() => router.replace('/(tabs)/events')} />
      </Page>
    );
  }

  const from = origin ?? {
    x: heroWidth * 0.08,
    y: heroHeight * 0.1,
    width: heroWidth * 0.84,
    height: heroHeight * 0.85,
    radius: 28,
  };
  const frame = {
    left: progress.interpolate({ inputRange: [0, 1], outputRange: [from.x, 0] }),
    top: progress.interpolate({ inputRange: [0, 1], outputRange: [from.y, 0] }),
    width: progress.interpolate({ inputRange: [0, 1], outputRange: [from.width, heroWidth] }),
    height: progress.interpolate({ inputRange: [0, 1], outputRange: [from.height, heroHeight] }),
    borderRadius: progress.interpolate({ inputRange: [0, 1], outputRange: [from.radius, 0] }),
  };
  // Capas de la foto durante el zoom:
  //  - originLayer: la foto que mostraba la card (en Tendencia es otra imagen) se funde hacia el afiche.
  const showOriginLayer = !!origin?.source && origin.source !== posterSource;
  const originLayerOpacity = progress.interpolate({ inputRange: [0, 0.15, 0.65], outputRange: [1, 1, 0] });
  const contentIn = {
    opacity: progress.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0, 0, 1] }),
    transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [56, 0] }) }],
  };
  // El fondo de la pantalla aparece rápido al abrir y se va al final al cerrar.
  const backdropOpacity = progress.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' });
  const chromeIn = { opacity: progress.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, 0, 1] }) };
  // Parallax: la foto se desplaza más lento que el contenido al hacer scroll.
  const parallax = {
    transform: [
      {
        translateY: scrollY.interpolate({
          inputRange: [-200, 0, heroHeight],
          outputRange: [-100, 0, heroHeight * 0.45],
          extrapolateRight: 'clamp',
        }),
      },
      { scale: scrollY.interpolate({ inputRange: [-200, 0], outputRange: [1.4, 1], extrapolateRight: 'clamp' }) },
    ],
  };

  const palette = eventPalette(event);
  const isFavorite = favorites.includes(event.id);
  // El botón de Spotify sólo tiene sentido en eventos de música con artistas (no en coros escolares).
  const hasMusic = eventGroup(event) === 'Música' && event.lineupKind !== 'people';
  const scheduleEvent = async () => {
    setCalendarBusy(true);
    setCalendarMessage('');
    try {
      await addEventToCalendar(event);
      setCalendarMessage(t('calendarAdded'));
    } catch (error) {
      console.error('Unable to add event to the calendar.', error);
      setCalendarMessage(error instanceof Error ? error.message : t('calendarAddFailed'));
    } finally {
      setCalendarBusy(false);
    }
  };
  const startCheckout = () => {
    if (!selectedTier) return;
    const params = { eventId: event.id, tierId: selectedTier.id, quantity: '1' };
    if (!user) {
      router.push({ pathname: '/login', params: { next: 'checkout', ...params } });
      return;
    }
    router.push({
      pathname: '/checkout/[id]',
      params: { id: event.id, ticketId: selectedTier.id, quantity: '1' },
    });
  };

  return (
    <View style={styles.screen}>
      <AccentContext.Provider value={palette}>
      <GlassBackdrop opacity={backdropOpacity} tint={palette.orbs}>
        <Animated.ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: useNative,
          })}
          contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        >
          {/* Foto inmersiva: arranca en la posición de la card y se expande a la mitad superior */}
          <Animated.View
            onLayout={(e) => setHeroWidth(e.nativeEvent.layout.width)}
            style={[{ height: heroHeight, zIndex: 2 }, parallax]}
          >
            <Animated.View style={[styles.heroFrame, frame]}>
              {/* Respaldo local: se ve mientras la foto carga o si no hay conexión. */}
              {posterSource !== event.image ? (
                <Animated.Image source={event.image} resizeMode="cover" style={styles.heroImageFill} />
              ) : null}
              <Animated.Image
                source={posterSource}
                resizeMode="cover"
                style={styles.heroImageFill}
              />
              {showOriginLayer ? (
                <Animated.Image
                  source={origin?.source}
                  resizeMode="cover"
                  style={[styles.heroImageFill, { opacity: originLayerOpacity }]}
                />
              ) : null}
              <LinearGradient
                colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.25)']}
                locations={[0, 0.25, 0.7, 1]}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </Animated.View>

          <Animated.View style={[styles.sheetWrap, contentIn]}>
            <GlassCard style={styles.sheet}>
              {mode === 'nota' ? (
                <StoryBody event={event} />
              ) : (
              <>
              <View style={styles.eventHeading}>
                <Text style={[styles.category, { color: palette.text }]}>{event.category}</Text>
                <Text style={styles.title}>{event.title}</Text>
                <Text style={styles.subtitle}>{event.subtitle}</Text>
              </View>
              <View style={styles.metaCard}>
                <MetaRow icon="event" title={formatEventWhen(event)} subtitle={whenNote(event)} />
                <Button
                  disabled={calendarBusy}
                  icon="event"
                  label={calendarBusy ? t('addingToCalendar') : t('addToCalendar')}
                  onPress={() => void scheduleEvent()}
                  variant="secondary"
                />
                {calendarMessage ? (
                  <Text accessibilityLiveRegion="polite" style={styles.calendarMessage}>{calendarMessage}</Text>
                ) : null}
                <View style={styles.divider} />
                <MetaRow icon="location-on" title={event.venue} subtitle={event.neighborhood} />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/directions/[id]', params: { id: event.id } })}
                  style={styles.locationLink}
                >
                  <Text style={styles.locationLinkText}>{t('seeLocation')}</Text>
                  <Icon name="chevron-right" size={20} color={colors.primary} />
                </Pressable>
              </View>
              <View style={styles.descriptionBlock}>
                <SectionTitle title={t('aboutEvent')} />
                <Text style={styles.description}>{event.description}</Text>
              </View>
              {event.lineup.length ? (
                <View style={styles.descriptionBlock}>
                  <SectionTitle title={hasMusic ? t('lineup') : t('participants')} />
                  {hasMusic ? <Text style={styles.lineupHint}>{t('listenBefore')}</Text> : null}
                  <LineupArtists lineup={event.lineup} spotify={hasMusic} />
                </View>
              ) : null}
              {event.tiers.length ? (
              <View style={styles.tierSection}>
                <SectionTitle title={t('chooseTicket')} />
                {event.tiers.map((tier) => {
                  const selected = tier.id === selectedTier?.id;
                  return (
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      key={tier.id}
                      onPress={() => setSelectedTierId(tier.id)}
                      style={[styles.tierCard, selected && styles.tierCardSelected]}
                    >
                      <View style={styles.radio}>
                        {selected ? <View style={styles.radioDot} /> : null}
                      </View>
                      <View style={styles.tierCopy}>
                        <Text style={styles.tierName}>{tier.name}</Text>
                        <Text style={styles.tierAvailability}>{t('generalAdmission')}</Text>
                      </View>
                      <Text style={styles.tierPrice}>{formatPrice(tier.price)}</Text>
                    </Pressable>
                  );
                })}
              </View>
              ) : (
                <OfficialTickets event={event} />
              )}
              {event.tiers.length ? (
                <>
                  <View style={styles.purchaseNote}>
                    <Icon name="verified-user" size={17} color={palette.text} />
                    <Text style={styles.purchaseNoteText}>{t('protectedPurchase')}</Text>
                  </View>
                  <Button label={t('chooseTickets')} onPress={startCheckout} color={palette.fill} />
                  <Text style={styles.demoNote}>{t('demoPurchase')}</Text>
                </>
              ) : null}
              {event.sourceUrl ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => void Linking.openURL(event.sourceUrl!).catch(() => undefined)}
                  style={styles.sourceLink}
                >
                  <Text style={styles.sourceText}>{t('sourceInMendoza')}</Text>
                  <Icon name="open-in-new" size={14} color={colors.muted} />
                </Pressable>
              ) : null}
              </>
              )}
            </GlassCard>
          </Animated.View>
        </Animated.ScrollView>

        {/* Controles flotando sobre la foto */}
        <Animated.View pointerEvents="box-none" style={[styles.topBar, { top: insets.top + 8 }, chromeIn]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            onPress={goBack}
            style={styles.floatingButton}
          >
            <Icon name="arrow-back" size={24} color={colors.navy} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? t('removeFavorite') : t('saveFavorite')}
            onPress={() => toggleFavorite(event.id)}
            style={styles.floatingButton}
          >
            <Icon name={isFavorite ? 'favorite' : 'favorite-border'} size={24} color={isFavorite ? colors.danger : colors.navy} />
          </Pressable>
        </Animated.View>
      </GlassBackdrop>
      </AccentContext.Provider>
    </View>
  );
}

export default function EventDetailScreen() {
  return <EventScreen mode="detalle" />;
}

/** Nota del evento: lo cuenta y lo explica; al final, un resumen de datos y el paso a la ficha. */
function StoryBody({ event }: { event: EventItem }) {
  const story = storyFor(event);
  const price = priceLabel(event);
  return (
    <>
      <View style={styles.eventHeading}>
        <Text style={styles.category}>{t('storyKicker', { group: groupLabel(eventGroup(event)) })}</Text>
        <Text style={styles.title}>{story.headline}</Text>
        <Text style={styles.storyLead}>{story.teaser}</Text>
        <Text style={styles.storyByline}>
          {t('storyByline')}
          {currentLanguage() !== 'es' ? `\n${t('storyTranslated')}` : ''}
        </Text>
      </View>
      <View style={styles.storyBody}>
        {story.body.map((paragraph, index) => (
          <Text key={index} style={styles.storyParagraph}>
            {paragraph}
          </Text>
        ))}
      </View>
      <View style={styles.metaCard}>
        <Text style={styles.storyFactsTitle}>{event.title}</Text>
        <MetaRow icon="event" title={formatEventWhen(event)} subtitle={whenNote(event)} />
        <MetaRow icon="location-on" title={event.venue} subtitle={event.neighborhood} />
        <MetaRow
          icon="confirmation-number"
          title={price ?? t('priceTbc')}
          subtitle={
            event.ticketLabel && event.ticketLabel !== 'inMendoza'
              ? t(isInquiryOnly(event) ? 'inquiriesAt' : 'ticketsIn', { name: event.ticketLabel })
              : t('moreInfoInEvent')
          }
        />
      </View>
      <Button
        icon="arrow-forward"
        label={t(isInquiryOnly(event) || event.ticketLabel === 'inMendoza' ? 'seeDetails' : 'seeDetailsTickets')}
        onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })}
      />
      {event.sourceUrl ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(event.sourceUrl!).catch(() => undefined)}
          style={styles.sourceLink}
        >
          <Text style={styles.sourceText}>{t('sourceInMendoza')}</Text>
          <Icon name="open-in-new" size={14} color={colors.muted} />
        </Pressable>
      ) : null}
    </>
  );
}

/** Aclaración bajo la fecha:sin inventar horarios de apertura de puertas. */
function whenNote(event: EventItem) {
  if (!event.time) return t('timeTbc');
  if (event.endDate && event.endDate !== event.date) return t('severalDaysStart');
  return t('startTime');
}

/**
 * Entradas de eventos reales: la venta es del organizador. Muestra el precio sólo si fue publicado
 * (o "Entrada libre") y lleva a la venta oficial o al canal del organizador. Si es su Instagram, habla
 * de consultas: ahí no necesariamente se venden entradas.
 */
function OfficialTickets({ event }: { event: EventItem }) {
  const accent = useAccent();
  const price = priceLabel(event);
  const isInfo = event.ticketLabel === 'inMendoza';
  const isInquiry = isInquiryOnly(event);
  const detail = event.ticketUrl
    ? isInfo
      ? t('allInfoInListing')
      : t(isInquiry ? 'inquiriesAt' : 'ticketsAvailableAt', { name: event.ticketLabel ?? '' })
    : event.free
      ? t('free')
      : t('askOrganizer');
  const buttonLabel = isInfo
    ? t('seeMoreInfo')
    : event.free || isInquiry
      ? t('moreInfoAt', { name: event.ticketLabel ?? '' })
      : t('getTicketAt', { name: event.ticketLabel ?? '' });
  return (
    <View style={styles.tierSection}>
      <SectionTitle title={t(isInquiry ? 'priceAndInquiries' : 'tickets')} />
      <View style={[styles.tierCard, styles.ticketInfo]}>
        <View style={[styles.ticketIcon, accent && { backgroundColor: accent.soft }]}>
          <Icon name="confirmation-number" size={20} color={accent?.text ?? colors.primary} />
        </View>
        <View style={styles.tierCopy}>
          <Text style={styles.tierName}>{price ?? t('priceTbcOrganizer')}</Text>
          {event.price?.note ? <Text style={styles.tierAvailability}>{event.price.note}</Text> : null}
          <Text style={styles.tierAvailability}>{detail}</Text>
        </View>
      </View>
      {event.ticketUrl ? (
        <Button
          icon="open-in-new"
          color={accent?.fill}
          label={buttonLabel}
          onPress={() => void Linking.openURL(event.ticketUrl!).catch(() => undefined)}
        />
      ) : null}
      {event.ticketUrl && !isInfo && !isInquiry ? (
        <Text style={[styles.demoNote, styles.officialNote]}>{t('soldByOrganizer')}</Text>
      ) : null}
    </View>
  );
}

function MetaRow({ icon, title, subtitle }: { icon: 'event' | 'location-on' | 'confirmation-number'; title: string; subtitle: string }) {
  const accent = useAccent();
  return (
    <View style={styles.metaRow}>
      <View style={[styles.metaIcon, accent && { backgroundColor: accent.soft }]}>
        <Icon name={icon} size={21} color={accent?.text ?? colors.primary} />
      </View>
      <View style={styles.metaCopy}>
        <Text style={styles.metaTitle}>{title}</Text>
        <Text style={styles.metaSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  screen: {
    flex: 1,
    backgroundColor: 'transparent', // deja ver la pantalla anterior durante el zoom
  },
  // En la web una imagen sin ancho/alto explícitos toma el tamaño del archivo: siempre 100 %.
  heroImageFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  storyLead: {
    marginTop: 8,
    color: colors.navy,
    fontFamily: font.medium,
    fontSize: 17,
    lineHeight: 24,
  },
  storyByline: {
    marginTop: 10,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  storyBody: {
    gap: 14,
  },
  storyParagraph: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 15.5,
    lineHeight: 25,
  },
  storyFactsTitle: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  heroFrame: {
    position: 'absolute',
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  sheetWrap: {
    marginTop: -SHEET_OVERLAP,
    zIndex: 3,
    alignItems: 'center',
  },
  // Panel de vidrio a lo ancho, sin esquinas redondeadas ni bordes laterales: se funde con la foto.
  sheet: {
    width: '100%',
    maxWidth: 1040,
    paddingHorizontal: spacing.page,
    paddingTop: 18,
    paddingBottom: 24,
    borderRadius: 0,
    borderWidth: 0,
    borderTopWidth: 0,
    gap: 18,
  },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  floatingButton: {
    ...glass,
    backgroundColor: colors.glassStrong,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroWrap: {
    position: 'relative',
  },
  hero: {
    width: '100%',
    height: 278,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassStrong,
  },
  eventHeading: {
    gap: 0,
  },
  category: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 13,
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    color: colors.text,
    fontFamily: font.semiBold,
    fontSize: 17,
  },
  metaCard: {
    padding: 13,
    borderRadius: spacing.cardRadius,
    ...glass,
    gap: 10,
    ...spacing.shadow,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  metaIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
  },
  metaCopy: {
    flex: 1,
  },
  metaTitle: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  metaSubtitle: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    marginLeft: 44,
  },
  locationLink: {
    minHeight: 32,
    paddingLeft: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationLinkText: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 13,
  },
  descriptionBlock: {
    gap: 8,
  },
  description: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  lineupHint: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 13,
    marginTop: -4,
  },
  lineup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  artistPill: {
    minHeight: 35,
    paddingHorizontal: 11,
    borderRadius: 18,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  artistName: {
    color: colors.navy,
    fontFamily: font.medium,
    fontSize: 13,
  },
  tierSection: {
    gap: 9,
  },
  tierCard: {
    minHeight: 72,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    ...glass,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tierCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  radio: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primaryFill,
  },
  tierCopy: {
    flex: 1,
    gap: 1,
  },
  tierName: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  tierAvailability: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  tierPrice: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 15,
  },
  purchaseNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  purchaseNoteText: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  ticketInfo: {
    alignItems: 'center',
  },
  ticketIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  officialNote: {
    marginTop: -6,
  },
  sourceLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  sourceText: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  demoNote: {
    marginTop: -12,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 11,
    textAlign: 'center',
  },
  calendarMessage: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 13,
    textAlign: 'center',
  },
  missingTitle: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 22,
  },
}));
