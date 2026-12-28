import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, font, themedStyles } from '../theme';
import { toIsoDate } from '../utils/dateFilters';
import { useT } from '../i18n/useT';
import { Icon } from './Icon';

/** Iniciales de los días en el idioma activo, empezando el domingo (D L M M J V S / S M T W T F S). */
const weekdayInitials = (locale: string) =>
  Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2026, 1, 1 + i, 12)).toLocaleUpperCase(locale),
  );

/**
 * Calendario de un mes para elegir un día puntual. Los días con eventos llevan un punto;
 * los días pasados quedan deshabilitados.
 */
export function MonthCalendar({
  month,
  selected,
  marked,
  onSelect,
  onMonthChange,
  today = toIsoDate(new Date()),
  style,
}: {
  /** Primer día del mes que se muestra. */
  month: Date;
  selected: string | null;
  /** Fechas "AAAA-MM-DD" con al menos un evento. */
  marked: Set<string>;
  onSelect: (date: string) => void;
  onMonthChange: (month: Date) => void;
  today?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { t, locale } = useT();
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1, 12);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leading = first.getDay(); // huecos antes del día 1 (domingo = 0)
  const cells: (string | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toIsoDate(new Date(year, monthIndex, i + 1, 12))),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first);
  const thisMonth = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 1, 12);
  const canGoBack = first > thisMonth;

  return (
    <View style={[styles.card, style]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('prevMonth')}
          disabled={!canGoBack}
          hitSlop={8}
          onPress={() => onMonthChange(new Date(year, monthIndex - 1, 1, 12))}
          style={[styles.navButton, !canGoBack && styles.disabled]}
        >
          <Icon name="chevron-left" size={22} color={colors.navy} />
        </Pressable>
        <Text style={styles.title}>{title.charAt(0).toLocaleUpperCase(locale) + title.slice(1)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('nextMonth')}
          hitSlop={8}
          onPress={() => onMonthChange(new Date(year, monthIndex + 1, 1, 12))}
          style={styles.navButton}
        >
          <Icon name="chevron-right" size={22} color={colors.navy} />
        </Pressable>
      </View>
      <View style={styles.week}>
        {weekdayInitials(locale).map((day, i) => (
          <Text key={i} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>
      {weeks.map((week, w) => (
        <View key={w} style={styles.week}>
          {week.map((date, i) => {
            if (!date) return <View key={i} style={styles.cell} />;
            const past = date < today;
            const isSelected = date === selected;
            const isToday = date === today;
            const hasEvents = marked.has(date);
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`${Number(date.slice(8))}${hasEvents ? t('withEvents') : ''}`}
                accessibilityState={{ selected: isSelected, disabled: past }}
                disabled={past}
                onPress={() => onSelect(date)}
                style={styles.cell}
              >
                <View style={[styles.day, isToday && styles.today, isSelected && styles.selected]}>
                  <Text
                    style={[
                      styles.dayText,
                      hasEvents && styles.dayTextEvents,
                      past && styles.dayTextPast,
                      isSelected && styles.dayTextSelected,
                    ]}
                  >
                    {Number(date.slice(8))}
                  </Text>
                </View>
                <View style={[styles.dot, !hasEvents && styles.dotHidden, isSelected && styles.dotSelected]} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
    borderRadius: 22,
    gap: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  navButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  disabled: { opacity: 0.35 },
  title: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  week: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    color: colors.muted,
    fontFamily: font.medium,
    fontSize: 11,
    paddingVertical: 4,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },
  day: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: {
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  selected: {
    backgroundColor: colors.primaryFill,
    borderColor: colors.primaryFill,
  },
  dayText: {
    color: colors.navy,
    fontFamily: font.regular,
    fontSize: 14,
  },
  dayTextEvents: {
    fontFamily: font.bold,
  },
  dayTextPast: {
    color: colors.muted,
    opacity: 0.5,
  },
  dayTextSelected: {
    color: colors.onPrimary,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 1,
    backgroundColor: colors.primary,
  },
  dotHidden: { opacity: 0 },
  dotSelected: { backgroundColor: colors.primary },
}));
