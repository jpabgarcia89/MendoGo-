import { Icon } from '../../components/Icon';
import { router } from 'expo-router';
import { Image, Text, View } from 'react-native';
import { Button, AppHeader, EmptyState, Page, SectionTitle } from '../../components/ui';
import { eventImageSource, formatEventWhen } from '../../data/events';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, spacing, glass, themedStyles } from '../../theme';

export default function TicketsScreen() {
  const { events, tickets } = useAppStore();
  const { t } = useT();

  return (
    <Page header={<AppHeader />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{t('yourNextPlans')}</Text>
        <SectionTitle title={t('myTickets')} />
      </View>
      {tickets.length ? (
        <View style={styles.ticketList}>
          {tickets.map((ticket) => {
            const event = events.find((item) => item.id === ticket.eventId);
            return (
              <View key={ticket.id} style={styles.ticketCard}>
                <Image
                  source={event ? eventImageSource(event) : require('../../../assets/arte/musica-escenario.jpg')}
                  style={styles.ticketImage}
                />
                <View style={styles.ticketBody}>
                  <View style={styles.status}>
                    <Icon name="check-circle" size={15} color={colors.success} />
                    <Text style={styles.statusText}>{t('confirmed')}</Text>
                  </View>
                  <Text style={styles.eventTitle}>{ticket.eventTitle}</Text>
                  <Text style={styles.ticketMeta}>{ticket.tierName} · {ticket.quantity === 1 ? t('ticket1') : t('ticketN', { n: ticket.quantity })}</Text>
                  <Text style={styles.ticketMeta}>
                    {event ? formatEventWhen(event) : t('dateTbc')}
                  </Text>
                  <View style={styles.codeRow}>
                    <Text style={styles.codeLabel}>{t('code')}</Text>
                    <Text style={styles.code}>{ticket.confirmationCode}</Text>
                  </View>
                  <Button
                    label={t('seeEvent')}
                    onPress={() => router.push({ pathname: '/event/[id]', params: { id: ticket.eventId } })}
                    variant="secondary"
                  />
                </View>
              </View>
            );
          })}
          <Text style={styles.note}>{t('demoTicketsNote')}</Text>
        </View>
      ) : (
        <EmptyState
          action={t('exploreEvents')}
          icon="confirmation-number"
          message={t('noTicketsText')}
          onPress={() => router.push('/(tabs)/events')}
          title={t('noTicketsTitle')}
        />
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
  ticketList: {
    gap: 14,
  },
  ticketCard: {
    overflow: 'hidden',
    borderRadius: spacing.cardRadius,
    ...glass,
    ...spacing.shadow,
  },
  ticketImage: {
    width: '100%',
    height: 170,
  },
  ticketBody: {
    padding: 14,
    gap: 5,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusText: {
    color: colors.success,
    fontFamily: font.semiBold,
    fontSize: 12,
  },
  eventTitle: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 20,
  },
  ticketMeta: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 13,
  },
  codeRow: {
    marginTop: 6,
    marginBottom: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.background,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  codeLabel: {
    color: colors.muted,
    fontFamily: font.medium,
  },
  code: {
    color: colors.navy,
    fontFamily: font.bold,
    letterSpacing: 1,
  },
  note: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
    textAlign: 'center',
  },
}));
