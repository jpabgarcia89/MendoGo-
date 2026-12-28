import { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, Text, View, useWindowDimensions, type ViewStyle } from 'react-native';
import { CategoryChips } from '../../components/CategoryChips';
import { Icon } from '../../components/Icon';
import { EventListCard } from '../../components/EventCard';
import { GlassCard } from '../../components/Glass';
import { MonthCalendar } from '../../components/MonthCalendar';
import { AppHeader, Page, SearchField, SectionTitle } from '../../components/ui';
import { EVENT_GROUPS, eventGroup, overlapsDates } from '../../data/events';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, getThemeMode, glassStrong, themedStyles } from '../../theme';
import {
  datePresets,
  dateRange,
  fromIsoDate,
  shortDayLabel,
  toIsoDate,
  type DateFilter,
  type DatePreset,
} from '../../utils/dateFilters';

// Los grupos se filtran por su nombre en español (el dato); en pantalla se muestran traducidos.
const ALL = 'Todos';
const GROUP_OPTIONS = [ALL, ...EVENT_GROUPS];

/** Todos los días de un evento (los de varios días se marcan completos en el calendario). */
function eventDays(date: string, endDate?: string): string[] {
  const days = [date];
  if (!endDate) return days;
  for (let day = fromIsoDate(date); toIsoDate(day) < endDate && days.length < 62; ) {
    day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 12);
    days.push(toIsoDate(day));
  }
  return days;
}
const PICK_DAY = 'day';
const DATE_KEYS = [...datePresets().map((option) => option.preset), PICK_DAY];

export default function EventsScreen() {
  const { width } = useWindowDimensions();
  const { events } = useAppStore();
  const { t } = useT();
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState(ALL);
  const groupLabels: Record<string, string> = {
    [ALL]: t('groupAll'),
    Música: t('groupMusic'),
    Excursiones: t('groupTrips'),
    Espectáculos: t('groupShows'),
    Gastronomía: t('groupFood'),
  };
  const [dateFilter, setDateFilter] = useState<DateFilter>({ kind: 'preset', preset: 'any' });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12);
  });

  const pickedDay = dateFilter.kind === 'day' ? dateFilter.date : null;
  const activeDateKey = dateFilter.kind === 'day' ? PICK_DAY : dateFilter.preset;
  const dateLabels: Record<string, string> = {
    ...Object.fromEntries(datePresets().map((option) => [option.preset, option.label])),
    [PICK_DAY]: pickedDay ? shortDayLabel(pickedDay) : t('pickDay'),
  };

  // Días con eventos del grupo elegido: se marcan en el calendario.
  const markedDays = useMemo(
    () =>
      new Set(
        events
          .filter((event) => activeGroup === ALL || eventGroup(event) === activeGroup)
          .flatMap((event) => eventDays(event.date, event.endDate)),
      ),
    [activeGroup, events],
  );

  const filteredEvents = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es-AR');
    const range = dateRange(dateFilter);
    return events
      .filter((event) => {
        const matchesGroup = activeGroup === ALL || eventGroup(event) === activeGroup;
        const matchesQuery = `${event.title} ${event.subtitle} ${event.venue} ${event.category}`
          .toLocaleLowerCase('es-AR')
          .includes(normalized);
        return matchesGroup && matchesQuery && (!range || overlapsDates(event, range[0], range[1]));
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [activeGroup, dateFilter, events, query]);

  const onDateChip = (key: string) => {
    if (key === PICK_DAY) {
      // Abre (o cierra) el calendario; el filtro cambia recién al tocar un día.
      if (pickedDay) setCalendarMonth(fromIsoDate(pickedDay));
      setCalendarOpen((open) => !open);
      return;
    }
    setCalendarOpen(false);
    setDateFilter({ kind: 'preset', preset: key as DatePreset });
  };

  const summary = `${filteredEvents.length === 1 ? t('eventsCount1') : t('eventsCountN', { n: filteredEvents.length })}${
    activeDateKey === 'any' ? '' : ` · ${dateLabels[activeDateKey]}`
  }`;

  return (
    <Page header={<AppHeader />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{t('discoverNew')}</Text>
        <SectionTitle title={t('events')} />
      </View>
      <SearchField onChangeText={setQuery} placeholder={t('eventsSearchPlaceholder')} value={query} />
      <CategoryChips categories={GROUP_OPTIONS} labels={groupLabels} active={activeGroup} onChange={setActiveGroup} />
      <View style={styles.dateBlock}>
        <Text style={styles.filterLabel}>{t('when')}</Text>
        <CategoryChips
          compact
          categories={DATE_KEYS}
          labels={dateLabels}
          active={calendarOpen ? PICK_DAY : activeDateKey}
          onChange={onDateChip}
        />
      </View>
      {/* Calendario en ventana emergente sobre la pantalla: no empuja la lista hacia abajo. */}
      <Modal
        transparent
        visible={calendarOpen}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setCalendarOpen(false)}
      >
        <View style={styles.popupRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('closeCalendar')}
            onPress={() => setCalendarOpen(false)}
            style={styles.popupBackdrop}
          />
          {/* Vidrio: deja ver la pantalla desenfocada detrás (backdrop-filter en la web, expo-blur en Android). */}
          <GlassCard style={styles.popup} intensity={70}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>{t('chooseDay')}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('close')}
                hitSlop={8}
                onPress={() => setCalendarOpen(false)}
                style={styles.popupClose}
              >
                <Icon name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>
            <MonthCalendar
              month={calendarMonth}
              selected={pickedDay}
              marked={markedDays}
              onMonthChange={setCalendarMonth}
              onSelect={(date) => {
                setDateFilter({ kind: 'day', date });
                setCalendarOpen(false);
              }}
              style={styles.popupCalendar}
            />
            <Text style={styles.popupHint}>{t('daysWithDot')}</Text>
          </GlassCard>
        </View>
      </Modal>
      <Text style={styles.summary}>{summary}</Text>
      {filteredEvents.length ? (
        <View style={styles.eventList}>
          {filteredEvents.map((event) => (
            <View key={event.id} style={[styles.eventCardWrap, width >= 760 && styles.eventCardWide]}>
              <EventListCard event={event} />
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>{t('noEventsFilters')}</Text>
          <Text style={styles.emptyText}>{t('tryOtherDate')}</Text>
        </View>
      )}
    </Page>
  );
}

const styles = themedStyles(() => ({
  heading: {
    gap: 1,
  },
  eyebrow: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 13,
  },
  dateBlock: {
    gap: 6,
  },
  popupRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  popupBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(8,10,22,0.28)',
    // En la web la pantalla de atrás también se desenfoca un poco (en el teléfono sólo se oscurece).
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' } as ViewStyle)
      : null),
  },
  popup: {
    ...glassStrong,
    // Un poco más opaco y desenfocado que el vidrio común: el calendario tiene que leerse bien.
    backgroundColor: getThemeMode() === 'dark' ? 'rgba(28,33,52,0.84)' : 'rgba(255,255,255,0.74)',
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(40px) saturate(170%)', WebkitBackdropFilter: 'blur(40px) saturate(170%)' } as ViewStyle)
      : null),
    width: '100%',
    maxWidth: 380,
    padding: 14,
    paddingTop: 12,
    borderRadius: 26,
    gap: 6,
  },
  popupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  popupTitle: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 18,
  },
  popupClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  popupCalendar: {
    paddingHorizontal: 0,
    backgroundColor: 'transparent',
  },
  popupHint: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
    textAlign: 'center',
  },
  filterLabel: {
    color: colors.muted,
    fontFamily: font.semiBold,
    fontSize: 12,
    marginBottom: -2,
  },
  summary: {
    color: colors.muted,
    fontFamily: font.medium,
    fontSize: 12,
    marginTop: -4,
  },
  eventList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  eventCardWrap: {
    width: '100%',
  },
  eventCardWide: {
    width: '48%',
  },
  empty: {
    paddingVertical: 44,
    alignItems: 'center',
    gap: 4,
  },
  emptyTitle: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 18,
  },
  emptyText: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 14,
  },
}));
