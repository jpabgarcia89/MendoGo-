import { Icon } from '../../components/Icon';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppHeader, Button, Field, Page, SectionTitle } from '../../components/ui';
import { formatPrice, serviceFee } from '../../data/events';
import { t } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, spacing, glass, themedStyles } from '../../theme';

export default function PaymentScreen() {
  const { id, ticketId, quantity: quantityParam } = useLocalSearchParams<{
    id: string;
    ticketId?: string;
    quantity?: string;
  }>();
  const { events, addTicket, user } = useAppStore();
  useT();
  const event = events.find((item) => item.id === id);
  const tier = event?.tiers.find((item) => item.id === ticketId) ?? event?.tiers[0];
  const quantityNumber = Number(quantityParam);
  const quantity = Number.isInteger(quantityNumber) && quantityNumber > 0 ? Math.min(quantityNumber, 6) : 1;
  const total = useMemo(() => {
    if (!tier) return 0;
    const subtotal = tier.price * quantity;
    return subtotal + serviceFee(subtotal);
  }, [quantity, tier]);
  const [cardholder, setCardholder] = useState(user?.name ?? '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  if (!event || !tier) {
    return (
      <Page header={<AppHeader back />}>
        <Text style={styles.title}>{t('purchaseNotFound')}</Text>
        <Button label={t('backToEvents')} onPress={() => router.replace('/(tabs)/events')} />
      </Page>
    );
  }

  const currentEvent = event;
  const currentTier = tier;

  function confirmPayment() {
    const digits = cardNumber.replace(/\D/g, '');
    if (cardholder.trim().length < 3) {
      setError(t('enterCardName'));
      return;
    }
    if (digits.length !== 16) {
      setError(t('useTestCard'));
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      setError(t('enterExpiry'));
      return;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      setError(t('cvvLength'));
      return;
    }

    setError('');
    setProcessing(true);
    const ticket = addTicket({
      eventId: currentEvent.id,
      eventTitle: currentEvent.title,
      tierName: currentTier.name,
      quantity,
      total,
    });

    setTimeout(() => {
      router.replace({
        pathname: '/success',
        params: { ticketId: ticket.confirmationCode, eventId: currentEvent.id },
      });
    }, 500);
  }

  return (
    <Page header={<AppHeader back />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{t('step2of2')}</Text>
        <SectionTitle title={t('paymentMethod')} />
      </View>
      <View style={styles.stepRow}>
        <Step label={t('stepTickets')} complete />
        <View style={styles.stepLine} />
        <Step label={t('stepPayment')} active />
        <View style={styles.stepLine} />
        <Step label={t('stepDone')} />
      </View>
      <View style={styles.demoNotice}>
        <Icon name="info-outline" size={19} color={colors.primary} />
        <Text style={styles.demoNoticeText}>
          Modo demostración: no ingreses una tarjeta real. Estos datos no se procesan ni se guardan.
        </Text>
      </View>
      <View style={styles.cardPreview}>
        <View style={styles.cardTop}>
          <Icon name="contactless" size={25} color={colors.surface} />
          <Icon name="credit-card" size={25} color={colors.surface} />
        </View>
        <Text style={styles.cardNumberPreview}>
          {cardNumber.replace(/\D/g, '').length ? `•••• •••• •••• ${cardNumber.replace(/\D/g, '').slice(-4)}` : '•••• •••• •••• ••••'}
        </Text>
        <View style={styles.cardBottom}>
          <Text numberOfLines={1} style={styles.cardholderPreview}>{cardholder || 'NOMBRE DEL TITULAR'}</Text>
          <Text style={styles.cardExpiryPreview}>{expiry || 'MM/AA'}</Text>
        </View>
        <Text style={styles.demoCardLabel}>{t('testCard')}</Text>
      </View>
      <View style={styles.formCard}>
        <SectionTitle title={t('cardDetails')} />
        <Field
          label={t('cardHolder')}
          onChangeText={setCardholder}
          placeholder={t('cardHolderPlaceholder')}
          value={cardholder}
        />
        <Field
          autoCapitalize="none"
          keyboardType="number-pad"
          label={t('testCardNumber')}
          maxLength={19}
          onChangeText={(value) => setCardNumber(formatCardInput(value))}
          placeholder="0000 0000 0000 0000"
          value={cardNumber}
        />
        <View style={styles.splitFields}>
          <View style={styles.splitField}>
            <Field
              autoCapitalize="none"
              keyboardType="number-pad"
              label={t('expiry')}
              maxLength={5}
              onChangeText={(value) => setExpiry(formatExpiryInput(value))}
              placeholder={t('expiryPlaceholder')}
              value={expiry}
            />
          </View>
          <View style={styles.splitField}>
            <Field
              autoCapitalize="none"
              keyboardType="number-pad"
              label="CVV"
              maxLength={4}
              onChangeText={(value) => setCvv(value.replace(/\D/g, ''))}
              placeholder="123"
              secureTextEntry
              value={cvv}
            />
          </View>
        </View>
      </View>
      {error ? (
        <View accessibilityLiveRegion="polite" style={styles.error}>
          <Icon name="error-outline" size={18} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>{t('totalToPay')}</Text>
        <Text style={styles.totalAmount}>{formatPrice(total)}</Text>
      </View>
      <Button disabled={processing} icon="lock" label={processing ? t('processingTest') : t('confirmTest')} onPress={confirmPayment} />
      <Pressable onPress={() => router.back()} style={styles.backLink}>
        <Text style={styles.backLinkText}>{t('backToSummary')}</Text>
      </Pressable>
    </Page>
  );
}

function Step({ label, active = false, complete = false }: { label: string; active?: boolean; complete?: boolean }) {
  return (
    <View style={styles.step}>
      <View style={[styles.stepDot, (active || complete) && styles.stepDotActive]}>
        {complete ? <Icon name="check" size={12} color={colors.onPrimary} /> : null}
      </View>
      <Text style={[styles.stepLabel, (active || complete) && styles.stepLabelActive]}>{label}</Text>
    </View>
  );
}

function formatCardInput(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiryInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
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
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  step: {
    alignItems: 'center',
    gap: 3,
  },
  stepDot: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryFill,
  },
  stepLabel: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 11,
  },
  stepLabelActive: {
    color: colors.navy,
    fontFamily: font.semiBold,
  },
  stepLine: {
    height: 1,
    flex: 1,
    marginHorizontal: 7,
    marginBottom: 17,
    backgroundColor: colors.line,
  },
  demoNotice: {
    padding: 11,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  demoNoticeText: {
    flex: 1,
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  cardPreview: {
    minHeight: 178,
    padding: 18,
    borderRadius: 25,
    backgroundColor: colors.navy,
    justifyContent: 'space-between',
    ...spacing.shadow,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardNumberPreview: {
    color: colors.surface,
    fontFamily: font.semiBold,
    fontSize: 19,
    letterSpacing: 1.4,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardholderPreview: {
    flex: 1,
    color: colors.surface,
    fontFamily: font.medium,
    fontSize: 13,
    textTransform: 'uppercase',
  },
  cardExpiryPreview: {
    color: colors.surface,
    fontFamily: font.medium,
    fontSize: 13,
  },
  demoCardLabel: {
    position: 'absolute',
    right: 18,
    top: 52,
    color: colors.inverseMuted,
    fontFamily: font.semiBold,
    fontSize: 9,
    letterSpacing: 1,
  },
  formCard: {
    padding: 14,
    borderRadius: spacing.cardRadius,
    ...glass,
    gap: 13,
  },
  splitFields: {
    flexDirection: 'row',
    gap: 10,
  },
  splitField: {
    flex: 1,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontFamily: font.medium,
    fontSize: 13,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 19,
  },
  totalAmount: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 22,
  },
  backLink: {
    alignItems: 'center',
    paddingVertical: 5,
  },
  backLinkText: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 14,
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 22,
  },
}));
