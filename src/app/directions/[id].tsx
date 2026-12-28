import { Icon } from '../../components/Icon';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Pressable, Text, View } from 'react-native';
import { GlassCard } from '../../components/Glass';
import { LineupArtists } from '../../components/LineupArtists';
import { AppHeader, Button, Page, SectionTitle } from '../../components/ui';
import { VenueMap } from '../../components/VenueMap';
import { mapsDirectionsUrl, mapsSearchUrl } from '../../components/venueMapUrls';
import { eventGroup, formatEventWhen, isInquiryOnly, priceLabel, type EventItem } from '../../data/events';
import { t } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, spacing, glass, themedStyles } from '../../theme';

export default function DirectionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { events } = useAppStore();
  useT(); // vuelve a dibujar al cambiar el idioma
  const event = events.find((item) => item.id === id);
  const [openingMaps, setOpeningMaps] = useState(false);

  if (!event) {
    return (
      <Page header={<AppHeader back />}>
        <Text style={styles.title}>{t('locationNotFound')}</Text>
      </Page>
    );
  }

  const mapQuery = `${event.venue}, ${event.address}`;
  const hasMusic = eventGroup(event) === 'Música' && event.lineupKind !== 'people';

  async function openMaps(kind: 'directions' | 'search') {
    setOpeningMaps(true);
    const url =
      kind === 'directions'
        ? mapsDirectionsUrl(mapQuery)
        : mapsSearchUrl(mapQuery);
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Unable to open the maps application.', error);
      Alert.alert(t('mapOpenFailTitle'), t('mapOpenFailText'));
    } finally {
      setOpeningMaps(false);
    }
  }

  return (
    <Page header={<AppHeader back />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{t('planArrival')}</Text>
        <SectionTitle title={t('howToGetThere')} />
      </View>
      {event.multiVenue ? (
        // Eventos en varios lugares: no hay un punto único que mostrar en el mapa.
        <GlassCard style={styles.venueCard}>
          <View style={styles.multiVenue}>
            <Icon name="map" size={30} color={colors.primary} />
            <Text style={styles.venueName}>{event.subtitle}</Text>
            <Text style={styles.address}>{t('multiVenueText', { area: event.neighborhood })}</Text>
          </View>
          {event.sourceUrl ? (
            <Button
              icon="open-in-new"
              label={t('seeVenueList')}
              onPress={() => void Linking.openURL(event.sourceUrl!).catch(() => undefined)}
            />
          ) : null}
        </GlassCard>
      ) : (
      <GlassCard style={styles.venueCard}>
        <VenueMap query={mapQuery} style={styles.mapImage} />
        <View style={styles.mapBadge}>
          <Icon name="location-on" size={18} color={colors.surface} />
          <Text style={styles.mapBadgeText}>{t('eventLocation')}</Text>
        </View>
        <Text style={styles.venueName}>{event.venue}</Text>
        <Text style={styles.address}>{event.address}</Text>
        <Text style={styles.neighborhood}>{event.neighborhood}</Text>
        <Button
          disabled={openingMaps}
          icon="near-me"
          label={openingMaps ? t('openingMap') : t('getDirections')}
          onPress={() => void openMaps('directions')}
        />
        <Button
          disabled={openingMaps}
          icon="location-on"
          label={t('seeInGoogleMaps')}
          onPress={() => void openMaps('search')}
          variant="secondary"
        />
      </GlassCard>
      )}
      <View style={styles.infoCard}>
        <SectionTitle title={t('beforeYouGo')} />
        <InfoRow icon="schedule" title={t('schedule')} detail={event.time ? formatEventWhen(event) : t('timeTbcShort', { when: formatEventWhen(event) })} />
        <InfoRow icon="confirmation-number" title={t('entry')} detail={entryDetail(event)} />
        {event.tiers.length ? (
          <InfoRow icon="door-front" title={t('yourTicket')} detail={t('yourTicketText')} />
        ) : null}
      </View>
      {event.lineup.length ? (
        <View style={styles.infoCard}>
          <SectionTitle title={hasMusic ? t('lineup') : t('participants')} />
          <LineupArtists lineup={event.lineup} spotify={hasMusic} />
        </View>
      ) : null}
      <Pressable onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })} style={styles.backToEvent}>
        <Icon name="arrow-back" size={18} color={colors.primary} />
        <Text style={styles.backToEventText}>{t('backToEvent')}</Text>
      </Pressable>
    </Page>
  );
}

/** Qué hace falta para entrar, sólo con lo publicado (sin inventar horarios de apertura). */
function entryDetail(event: EventItem) {
  const price = priceLabel(event);
  if (event.multiVenue) return `${price ? `${price}. ` : ''}${t('entryMultiVenue')}`;
  if (event.free) return t('entryFree');
  if (event.ticketLabel && event.ticketLabel !== 'inMendoza') {
    return `${price ? `${price}. ` : ''}${t(isInquiryOnly(event) ? 'inquiriesAt' : 'entryTickets', { name: event.ticketLabel })}`;
  }
  return `${price ? `${price}. ` : ''}${t('entryAsk')}`;
}

function InfoRow({ icon, title, detail }: { icon: 'schedule' | 'door-front' | 'confirmation-number'; title: string; detail: string }) {
  return (
    <View style={styles.infoRow}>
      <Icon name={icon} size={20} color={colors.primary} />
      <View style={styles.infoCopy}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoDetail}>{detail}</Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  multiVenue: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  heading: {
    gap: 1,
  },
  eyebrow: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 13,
  },
  venueCard: {
    padding: 12,
    borderRadius: spacing.cardRadius,
    ...glass,
    gap: 6,
    ...spacing.shadow,
  },
  mapImage: {
    width: '100%',
    height: 240,
    borderRadius: 18,
  },
  mapBadge: {
    position: 'absolute',
    top: 23,
    left: 23,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.navy,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  mapBadgeText: {
    color: colors.surface,
    fontFamily: font.medium,
    fontSize: 12,
  },
  venueName: {
    marginTop: 4,
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 20,
  },
  address: {
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 14,
  },
  neighborhood: {
    marginBottom: 8,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 13,
  },
  infoCard: {
    ...glass,
    padding: 14,
    borderRadius: spacing.cardRadius,
    ...glass,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  infoCopy: {
    flex: 1,
  },
  infoTitle: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 14,
  },
  infoDetail: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  artistRow: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  artistNumber: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artistNumberText: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 12,
  },
  artistName: {
    flex: 1,
    color: colors.text,
    fontFamily: font.medium,
    fontSize: 14,
  },
  backToEvent: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  backToEventText: {
    color: colors.primary,
    fontFamily: font.semiBold,
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 20,
  },
}));
