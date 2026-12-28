import { Icon } from '../../components/Icon';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { EventCarousel, TrendList } from '../../components/EventCard';
import { AppHeader, Page, SearchField, SectionTitle } from '../../components/ui';
import { formatEventDates } from '../../data/events';
import { eventThemeKey } from '../../data/eventTheme';
import { storyFor } from '../../data/stories';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, themedStyles } from '../../theme';

/** El inicio muestra los más próximos: dibujar toda la agenda acá sería pesado. El resto está en Eventos. */
const HOME_LIMIT = 15;

export default function HomeScreen() {
  const { events } = useAppStore();
  const { t } = useT();
  const [query, setQuery] = useState('');
  // Desplazamiento de la página (en el hilo de la interfaz): alimenta el zoom vertical de Tendencia.
  const scrollY = useSharedValue(0);
  const [maxScroll, setMaxScroll] = useState<number | null>(null);
  const visibleEvents = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es-AR');
    const matches = normalized
      ? events.filter((event) =>
          `${event.title} ${event.subtitle} ${event.category}`.toLocaleLowerCase('es-AR').includes(normalized),
        )
      : events;
    return matches.slice(0, HOME_LIMIT);
  }, [events, query]);
  const trending = useMemo(() => events.slice(0, HOME_LIMIT), [events]);
  // El fondo toma el tema (fiesta, bodega o familia) del evento que está al centro del carrusel.
  const [activeIndex, setActiveIndex] = useState(0);
  const activeEvent = visibleEvents[Math.min(activeIndex, visibleEvents.length - 1)];
  const backgroundTheme = activeEvent ? eventThemeKey(activeEvent) : null;

  return (
    <Page header={<AppHeader />} theme={backgroundTheme} scrollY={scrollY} onMaxScroll={(max) => setMaxScroll((m) => (m !== null && Math.abs(m - max) < 1 ? m : max))}>
      <SearchField onChangeText={setQuery} placeholder={t('homeSearchPlaceholder')} value={query} />
      <View style={styles.section}>
        <SectionTitle title={query ? t('results') : t('events')} action={t('seeAll')} onPress={() => router.push('/(tabs)/events')} />
        {visibleEvents.length ? (
          <EventCarousel events={visibleEvents} onActiveChange={setActiveIndex} />
        ) : (
          <View style={styles.noResults}>
            <Icon name="search-off" size={25} color={colors.muted} />
            <Text style={styles.noResultsText}>{t('noResultsName')}</Text>
          </View>
        )}
      </View>
      <View style={styles.section}>
        <SectionTitle title={t('trending')} />
        <TrendList
          events={trending}
          scrollY={scrollY}
          maxScroll={maxScroll}
          subtitleFor={(event) => `${event.title} · ${formatEventDates(event)}`}
          titleFor={(event) => storyFor(event).headline}
        />
      </View>
      <Pressable onPress={() => router.push('/(tabs)/community')} style={styles.communityBanner}>
        <View style={styles.communityIcon}>
          <Icon name="groups" size={22} color={colors.primary} />
        </View>
        <View style={styles.communityCopy}>
          <Text style={styles.communityTitle}>{t('communityBannerTitle')}</Text>
          <Text style={styles.communityText}>{t('communityBannerText')}</Text>
        </View>
        <Icon name="chevron-right" size={24} color={colors.navy} />
      </Pressable>
    </Page>
  );
}

const styles = themedStyles(() => ({
  section: {
    // Material: grilla de 8 dp. Con el interlineado del título queda a 16 dp de su contenido.
    gap: 8,
  },
  horizontalCards: {
    gap: 16,
    paddingVertical: 5,
    paddingRight: 6,
  },
  noResults: {
    minHeight: 100,
    borderRadius: 15,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  noResultsText: {
    color: colors.muted,
    fontFamily: font.regular,
  },
  communityBanner: {
    padding: 14,
    borderRadius: 15,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  communityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  communityCopy: {
    flex: 1,
  },
  communityTitle: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 14,
  },
  communityText: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 12,
  },
}));
