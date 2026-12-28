import { Icon } from '../components/Icon';
import { router, useLocalSearchParams } from 'expo-router';
import { Image, Text, View } from 'react-native';
import { Button, Page } from '../components/ui';
import { t } from '../i18n';
import { useT } from '../i18n/useT';
import { useAppStore } from '../state/store';
import { colors, font, themedStyles } from '../theme';

export default function PurchaseSuccessScreen() {
  const { ticketId } = useLocalSearchParams<{ ticketId?: string }>();
  const { tickets } = useAppStore();
  useT();
  const ticket = tickets.find((item) => item.confirmationCode === ticketId);

  return (
    <Page contentStyle={styles.content}>
      <View style={styles.successArtwork}>
        <Image source={require('../../assets/figma/ticket-success.png')} resizeMode="contain" style={styles.ticketImage} />
        <View style={styles.successBadge}>
          <Icon name="check" size={20} color={colors.onPrimary} />
        </View>
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{t('allSet')}</Text>
        <Text style={styles.message}>
          Tu compra de demostración se completó. Que disfrutes la buena música.
        </Text>
        {ticket ? (
          <View style={styles.confirmation}>
            <Text style={styles.confirmationLabel}>{t('ticketConfirmed')}</Text>
            <Text style={styles.eventTitle}>{ticket.eventTitle}</Text>
            <Text style={styles.confirmationCode}>{ticket.confirmationCode}</Text>
          </View>
        ) : null}
        <Text style={styles.thanks}>{t('thanks')}</Text>
      </View>
      <View style={styles.actions}>
        <Button label={t('seeMyTickets')} onPress={() => router.replace('/(tabs)/tickets')} />
        <Button label={t('backHome')} onPress={() => router.replace('/(tabs)')} variant="secondary" />
      </View>
    </Page>
  );
}

const styles = themedStyles(() => ({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 20,
  },
  successArtwork: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 225,
  },
  ticketImage: {
    width: 220,
    height: 220,
  },
  successBadge: {
    position: 'absolute',
    right: '22%',
    bottom: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.success,
    borderWidth: 3,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    alignItems: 'center',
    gap: 9,
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 29,
  },
  message: {
    maxWidth: 300,
    color: colors.text,
    fontFamily: font.semiBold,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
  },
  confirmation: {
    width: '100%',
    marginTop: 6,
    padding: 13,
    borderRadius: 14,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    gap: 2,
  },
  confirmationLabel: {
    color: colors.success,
    fontFamily: font.semiBold,
    fontSize: 12,
  },
  eventTitle: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 16,
  },
  confirmationCode: {
    color: colors.text,
    fontFamily: font.semiBold,
    fontSize: 13,
    letterSpacing: 1,
  },
  thanks: {
    marginTop: 6,
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 19,
    textAlign: 'center',
  },
  actions: {
    gap: 10,
    marginTop: 4,
  },
}));
