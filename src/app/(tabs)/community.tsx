import { Icon } from '../../components/Icon';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppHeader, Page, SearchField, SectionTitle } from '../../components/ui';
import { formatEventDates } from '../../data/events';
import { type MessageKey } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, spacing, glass, themedStyles } from '../../theme';

const circles: { id: string; titleKey: MessageKey; members: number; eventId: string }[] = [
  { id: 'abel-pintos', titleKey: 'circleAbel', members: 128, eventId: 'abel-pintos-arena-maipu' },
  { id: 'electronica', titleKey: 'circleElectro', members: 96, eventId: 'ale-castro-el-atico' },
  { id: 'vino', titleKey: 'circleWine', members: 54, eventId: 'brindemos' },
];

export default function CommunityScreen() {
  const { events } = useAppStore();
  const { t, language } = useT();
  const [query, setQuery] = useState('');
  const visibleCircles = useMemo(
    () =>
      circles.filter(
        (circle) =>
          events.some((event) => event.id === circle.eventId) &&
          t(circle.titleKey).toLocaleLowerCase().includes(query.toLocaleLowerCase()),
      ),
    // language: el título del círculo cambia con el idioma
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [events, query, language],
  );

  return (
    <Page header={<AppHeader back onBack={() => router.push('/(tabs)')} />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{t('connectMusic')}</Text>
        <SectionTitle title={t('community')} />
        <Text style={styles.description}>{t('communityText')}</Text>
      </View>
      <SearchField onChangeText={setQuery} placeholder={t('searchCommunity')} value={query} />
      <SectionTitle title={t('circlesForYou')} />
      {visibleCircles.length ? (
        <View style={styles.circleList}>
          {visibleCircles.map((circle, index) => {
            const event = events.find((item) => item.id === circle.eventId);
            if (!event) return null;

            return (
              <Pressable
                accessibilityRole="button"
                key={circle.id}
                onPress={() => router.push({ pathname: '/chat/[id]', params: { id: circle.id } })}
                style={({ pressed }) => [styles.circleCard, pressed && styles.pressed]}
              >
                <View style={[styles.circleIcon, index === 1 && styles.circleIconAlt]}>
                  <Icon name={index === 1 ? 'graphic-eq' : 'groups'} size={23} color={colors.primary} />
                </View>
                <View style={styles.circleCopy}>
                  <Text style={styles.circleTitle}>{t(circle.titleKey)}</Text>
                  <Text style={styles.circleMeta}>
                    {t('circleMembers', { n: circle.members, date: formatEventDates(event) })}
                  </Text>
                  <Text style={styles.circlePreview}>{t('circlePreview')}</Text>
                </View>
                <Icon name="chevron-right" size={23} color={colors.muted} />
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Text style={styles.emptyCircles}>{t('noCircles')}</Text>
      )}
      <SectionTitle title={t('people')} action={t('seeMessages')} onPress={() => router.push('/(tabs)/chat')} />
      <Pressable onPress={() => router.push({ pathname: '/chat/[id]', params: { id: 'susana' } })} style={styles.personCard}>
        <View style={styles.personAvatar}>
          <Text style={styles.personInitial}>S</Text>
        </View>
        <View style={styles.circleCopy}>
          <Text style={styles.circleTitle}>Susana Oria</Text>
          <Text style={styles.circlePreview}>{t('seedSusana')}</Text>
        </View>
        <Icon name="chat-bubble-outline" size={21} color={colors.primary} />
      </Pressable>
    </Page>
  );
}

const styles = themedStyles(() => ({
  heading: {
    gap: 2,
  },
  eyebrow: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 13,
  },
  description: {
    marginTop: 5,
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  circleList: {
    gap: 10,
  },
  emptyCircles: {
    paddingVertical: 18,
    color: colors.muted,
    fontFamily: font.regular,
    textAlign: 'center',
  },
  circleCard: {
    minHeight: 84,
    padding: 12,
    borderRadius: spacing.cardRadius,
    ...glass,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    ...spacing.shadow,
  },
  circleIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  circleIconAlt: {
    backgroundColor: colors.primarySoft,
  },
  circleCopy: {
    flex: 1,
    gap: 1,
  },
  circleTitle: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  circleMeta: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  circlePreview: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 12,
  },
  personCard: {
    minHeight: 70,
    padding: 10,
    borderRadius: 14,
    ...glass,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  personAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personInitial: {
    color: colors.surface,
    fontFamily: font.bold,
    fontSize: 17,
  },
  pressed: {
    opacity: 0.85,
  },
}));
