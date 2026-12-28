import { Icon } from '../../components/Icon';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader, Button, Page, SectionTitle } from '../../components/ui';
import { eventImageSource, formatEventWhen, formatPrice, serviceFee } from '../../data/events';
import { t } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, spacing, glass, themedStyles } from '../../theme';

export default function CheckoutScreen() {
  const { id, ticketId, quantity: quantityParam } = useLocalSearchParams<{
    id: string;
    ticketId?: string;
    quantity?: string;
  }>();
  const { events, user } = useAppStore();
  useT();
  const event = events.find((item) => item.id === id);
  const selectedTier = event?.tiers.find((tier) => tier.id === ticketId) ?? event?.tiers[0];
  const [quantity, setQuantity] = useState(() => {
    const parsed = Number(quantityParam);
    return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, 6) : 1;
  });

  useEffect(() => {
    if (!user && event && selectedTier) {
      router.replace({
        pathname: '/login',
        params: { next: 'checkout', eventId: event.id, tierId: selectedTier.id, quantity: String(quantity) },
      });
    }
  }, [event, quantity, selectedTier, user]);

  const subtotal = useMemo(() => selectedTier ? selectedTier.price * quantity : 0, [quantity, selectedTier]);
  const fee = serviceFee(subtotal);

  if (!event || !selectedTier) {
    return (
      <Page header={<AppHeader back />}>
        <Text style={styles.title}>{t('ticketNotFound')}</Text>
        <Button label={t('backToEvents')} onPress={() => router.replace('/(tabs)/events')} />
      </Page>
    );
  }

  if (!user) return null;

  return (
    <Page header={<AppHeader back />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{t('step1of2')}</Text>
        <SectionTitle title={t('yourPurchase')} />
      </View>
      <View style={styles.stepRow}>
        <Step label={t('stepTickets')} active />
        <View style={styles.stepLine} />
        <Step label={t('stepPayment')} />
        <View style={styles.stepLine} />
        <Step label={t('stepDone')} />
      </View>
      <View style={styles.ticketCard}>
        <Image source={eventImageSource(event)} resizeMode="cover" style={styles.eventImage} />
        <View style={styles.ticketCopy}>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventSubtitle}>{event.subtitle}</Text>
          <Text style={styles.eventMeta}>{formatEventWhen(event)}</Text>
          <View style={styles.tierRow}>
            <Text style={styles.tierName}>{selectedTier.name}</Text>
            <Text style={styles.tierPrice}>{formatPrice(selectedTier.price)}</Text>
          </View>
          <View style={styles.quantityRow}>
            <Text style={styles.quantityLabel}>{t('quantity')}</Text>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('removeTicket')}
                disabled={quantity <= 1}
                onPress={() => setQuantity((value) => Math.max(1, value - 1))}
                style={styles.stepperButton}
              >
                <Icon name="remove" size={18} color={quantity <= 1 ? colors.muted : colors.navy} />
              </Pressable>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('addTicket')}
                disabled={quantity >= 6}
                onPress={() => setQuantity((value) => Math.min(6, value + 1))}
                style={styles.stepperButton}
              >
                <Icon name="add" size={18} color={quantity >= 6 ? colors.muted : colors.navy} />
              </Pressable>
            </View>
          </View>
          <Text style={styles.quantityHint}>{t('maxTickets')}</Text>
        </View>
      </View>
      <View style={styles.summaryCard}>
        <SectionTitle title={t('orderSummary')} />
        <SummaryRow label={t('ticketsQty', { n: quantity })} value={formatPrice(subtotal)} />
        <SummaryRow label={t('serviceFee')} value={formatPrice(fee)} />
        <View style={styles.divider} />
        <SummaryRow label={t('totalToPay')} value={formatPrice(subtotal + fee)} strong />
      </View>
      <View style={styles.notice}>
        <Icon name="info-outline" size={18} color={colors.primary} />
        <Text style={styles.noticeText}>{t('testPurchaseNotice')}</Text>
      </View>
      <Button
        label={t('continueToPayment')}
        onPress={() =>
          router.push({
            pathname: '/payment/[id]',
            params: { id: event.id, ticketId: selectedTier.id, quantity: String(quantity) },
          })
        }
      />
      <Text style={styles.secureText}>{t('cardNotSaved')}</Text>
    </Page>
  );
}

function Step({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <View style={styles.step}>
      <View style={[styles.stepDot, active && styles.stepDotActive]}>
        {active ? <Icon name="check" size={12} color={colors.onPrimary} /> : null}
      </View>
      <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{label}</Text>
    </View>
  );
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, strong && styles.summaryStrong]}>{label}</Text>
      <Text style={[styles.summaryValue, strong && styles.summaryStrong]}>{value}</Text>
    </View>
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
  ticketCard: {
    overflow: 'hidden',
    borderRadius: spacing.cardRadius,
    ...glass,
    ...spacing.shadow,
  },
  eventImage: {
    width: '100%',
    height: 174,
  },
  ticketCopy: {
    padding: 14,
    gap: 2,
  },
  eventTitle: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 20,
  },
  eventSubtitle: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 14,
  },
  eventMeta: {
    marginTop: 3,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  tierRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tierName: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  tierPrice: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 15,
  },
  quantityRow: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantityLabel: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 14,
  },
  stepper: {
    minHeight: 36,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepperButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: {
    minWidth: 24,
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 17,
    textAlign: 'center',
  },
  quantityHint: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 11,
    textAlign: 'right',
  },
  summaryCard: {
    padding: 15,
    borderRadius: spacing.cardRadius,
    ...glass,
    gap: 11,
    ...spacing.shadow,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryLabel: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 14,
  },
  summaryValue: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 14,
  },
  summaryStrong: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 18,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
  },
  notice: {
    padding: 11,
    borderRadius: 11,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  noticeText: {
    flex: 1,
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  secureText: {
    marginTop: -12,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 11,
    textAlign: 'center',
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 22,
  },
}));
