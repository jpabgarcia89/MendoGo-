import { Icon } from '../../components/Icon';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { AppHeader, Button, Field, Page, SectionTitle } from '../../components/ui';
import {
  eventImageSource,
  events as seedEvents,
  type EventItem,
} from '../../data/events';
import { useAppStore } from '../../state/store';
import { hasInvalidSpotifyLink } from '../../utils/spotify';
import { colors, font, spacing, glass, themedStyles } from '../../theme';

type EventDraft = {
  title: string;
  subtitle: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  neighborhood: string;
  address: string;
  imageUrl: string;
  description: string;
  lineup: string;
  tiers: string;
};

const createDraft = (): EventDraft => ({
  title: '',
  subtitle: '',
  category: '',
  date: '',
  time: '',
  venue: '',
  neighborhood: '',
  address: '',
  imageUrl: '',
  description: '',
  lineup: '',
  tiers: 'General | 0',
});

const draftFromEvent = (event: EventItem): EventDraft => ({
  title: event.title,
  subtitle: event.subtitle,
  category: event.category,
  date: isoToDisplay(event.date),
  time: event.time,
  venue: event.venue,
  neighborhood: event.neighborhood,
  address: event.address,
  imageUrl: event.imageUrl ?? '',
  description: event.description,
  lineup: event.lineup.join('\n'),
  tiers: event.tiers.map((tier) => `${tier.name} | ${tier.price}`).join('\n'),
});

export default function ManageEventsScreen() {
  const { events, addEvent, updateEvent, deleteEvent } = useAppStore();
  const [draft, setDraft] = useState<EventDraft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const updateDraft = (key: keyof EventDraft, value: string) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
    setError('');
    setNotice('');
  };

  const startCreate = () => {
    setDraft(createDraft());
    setEditingId(null);
    setDeleteId(null);
    setError('');
    setNotice('');
  };

  const startEdit = (event: EventItem) => {
    setDraft(draftFromEvent(event));
    setEditingId(event.id);
    setDeleteId(null);
    setError('');
    setNotice('');
  };

  const closeEditor = () => {
    setDraft(null);
    setEditingId(null);
    setError('');
  };

  const saveEvent = () => {
    if (!draft) return;
    const title = draft.title.trim();
    const subtitle = draft.subtitle.trim();
    const category = draft.category.trim();
    const venue = draft.venue.trim();
    const address = draft.address.trim();
    const existing = events.find((event) => event.id === editingId);
    const lineup = draft.lineup.split(/\r?\n/).map((artist) => artist.trim()).filter(Boolean);
    const tiers = draft.tiers.split(/\r?\n/).map((line, index) => {
      const [name = '', price = ''] = line.split('|');
      return {
        id: existing?.tiers[index]?.id ?? `tier-${index + 1}`,
        name: name.trim(),
        price: Number(price.trim()),
      };
    });

    const badSpotify = lineup.find(hasInvalidSpotifyLink);
    if (badSpotify) {
      setError(`El link de Spotify de "${badSpotify.split('|')[0].trim()}" no es válido. Usá el link de un artista o tema (https://open.spotify.com/artist/… o https://open.spotify.com/track/…).`);
      return;
    }
    if (!title || !subtitle || !category || !venue || !address || !draft.date || !draft.time) {
      setError('Completá nombre, descripción corta, categoría, fecha, hora, lugar y dirección.');
      return;
    }
    const isoDate = displayToIso(draft.date.trim());
    if (!isoDate || !isValidDate(isoDate) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time)) {
      setError('Usá fecha DD/MM/AAAA y hora HH:MM (24 horas).');
      return;
    }
    if (!tiers.length || tiers.some((tier) => !tier.name || !Number.isFinite(tier.price) || tier.price <= 0)) {
      setError('Agregá al menos una entrada con nombre y precio mayor que cero.');
      return;
    }
    if (draft.imageUrl && !/^https:\/\/\S+$/i.test(draft.imageUrl.trim())) {
      setError('El afiche debe ser una URL segura que empiece con https://.');
      return;
    }

    const event: EventItem = {
      id: existing?.id ?? createEventId(title),
      title,
      subtitle,
      category,
      date: isoDate,
      time: draft.time,
      venue,
      neighborhood: draft.neighborhood.trim(),
      address,
      image: existing?.image ?? seedEvents[0].image,
      imageUrl: draft.imageUrl.trim() || undefined,
      trendImage: existing?.trendImage ?? seedEvents[0].trendImage,
      description: draft.description.trim(),
      lineup,
      tiers,
    };

    if (existing) {
      updateEvent(event);
      setNotice('Evento actualizado.');
    } else {
      addEvent(event);
      setNotice('Evento agregado.');
    }
    setDraft(null);
    setEditingId(null);
    setError('');
  };

  const confirmDelete = (eventId: string) => {
    deleteEvent(eventId);
    if (editingId === eventId) closeEditor();
    setDeleteId(null);
    setNotice('Evento quitado del catálogo. Las entradas ya emitidas se conservan.');
  };

  return (
    <Page header={<AppHeader back onBack={() => router.back()} />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>Catálogo local</Text>
        <SectionTitle title="Administrar eventos" />
        <Text style={styles.intro}>
          Editá la información y las entradas, o agregá y quitá eventos. En esta demo los cambios son locales y el editor no tiene acceso restringido.
        </Text>
      </View>

      {notice ? <Text accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text> : null}
      {draft ? (
        <View style={styles.formCard}>
          <SectionTitle title={editingId ? 'Editar evento' : 'Nuevo evento'} />
          <Field label="Artista o evento" value={draft.title} onChangeText={(value) => updateDraft('title', value)} />
          <Field label="Nombre corto" value={draft.subtitle} onChangeText={(value) => updateDraft('subtitle', value)} />
          <Field label="Categoría" value={draft.category} onChangeText={(value) => updateDraft('category', value)} />
          <View style={styles.splitFields}>
            <View style={styles.splitField}>
              <Field
                autoCapitalize="none"
                label="Fecha (DD/MM/AAAA)"
                placeholder="12/12/2026"
                value={draft.date}
                onChangeText={(value) => updateDraft('date', value)}
              />
            </View>
            <View style={styles.splitField}>
              <Field
                autoCapitalize="none"
                label="Hora (HH:MM)"
                placeholder="20:30"
                value={draft.time}
                onChangeText={(value) => updateDraft('time', value)}
              />
            </View>
          </View>
          <Field label="Lugar" value={draft.venue} onChangeText={(value) => updateDraft('venue', value)} />
          <Field label="Barrio y ciudad" value={draft.neighborhood} onChangeText={(value) => updateDraft('neighborhood', value)} />
          <Field label="Dirección" value={draft.address} onChangeText={(value) => updateDraft('address', value)} />
          <Field
            autoCapitalize="none"
            label="URL del afiche (opcional)"
            placeholder="https://..."
            value={draft.imageUrl}
            onChangeText={(value) => updateDraft('imageUrl', value)}
          />
          <Field
            label="Descripción"
            multiline
            value={draft.description}
            onChangeText={(value) => updateDraft('description', value)}
          />
          <Field
            label="Artistas del lineup (uno por línea · opcional: Nombre | link de Spotify del artista o tema)"
            placeholder={'Charlotte de Witte | https://open.spotify.com/artist/...\nAmelie Lens | https://open.spotify.com/track/...'}
            multiline
            value={draft.lineup}
            onChangeText={(value) => updateDraft('lineup', value)}
          />
          <Field
            label="Entradas: nombre | precio (una por línea)"
            multiline
            placeholder={'Campo | 50000\nVIP | 85000'}
            value={draft.tiers}
            onChangeText={(value) => updateDraft('tiers', value)}
          />
          {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
          <View style={styles.formActions}>
            <Button label="Guardar cambios" icon="check" onPress={saveEvent} />
            <Button label="Cancelar" onPress={closeEditor} variant="secondary" />
          </View>
        </View>
      ) : (
        <Button icon="add" label="Agregar evento" onPress={startCreate} />
      )}

      <View style={styles.listHeading}>
        <SectionTitle title={`Eventos (${events.length})`} />
        {draft ? (
          <Pressable accessibilityRole="button" onPress={closeEditor} style={styles.closeButton}>
            <Icon name="close" size={22} color={colors.navy} />
          </Pressable>
        ) : null}
      </View>
      {events.length ? (
        <View style={styles.eventList}>
          {events.map((event) => (
            <View key={event.id} style={styles.eventRow}>
              <Image source={eventImageSource(event)} style={styles.eventImage} />
              <Pressable accessibilityRole="button" onPress={() => startEdit(event)} style={styles.eventCopy}>
                <Text numberOfLines={1} style={styles.eventTitle}>{event.title}</Text>
                <Text numberOfLines={1} style={styles.eventSubtitle}>{event.subtitle}</Text>
                <Text numberOfLines={1} style={styles.eventMeta}>{isoToDisplay(event.date)} · {event.time}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Editar ${event.title}`}
                onPress={() => startEdit(event)}
                style={styles.iconButton}
              >
                <Icon name="edit" size={19} color={colors.primary} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Quitar ${event.title}`}
                onPress={() => setDeleteId(event.id)}
                style={styles.iconButton}
              >
                <Icon name="delete-outline" size={20} color={colors.danger} />
              </Pressable>
              {deleteId === event.id ? (
                <View style={styles.deletePrompt}>
                  <Text style={styles.deleteText}>¿Quitar este evento?</Text>
                  <Pressable accessibilityRole="button" onPress={() => confirmDelete(event.id)}>
                    <Text style={styles.deleteConfirm}>Quitar</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => setDeleteId(null)}>
                    <Text style={styles.cancelText}>Cancelar</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.empty}>No hay eventos. Agregá uno para volver a mostrar el catálogo.</Text>
      )}
    </Page>
  );
}

function isoToDisplay(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : iso;
}

function displayToIso(value: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  return match ? `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}` : null;
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function createEventId(title: string) {
  const slug = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug || 'evento'}-${Date.now()}`;
}

const styles = themedStyles(() => ({
  heading: { gap: 2 },
  eyebrow: { color: colors.primary, fontFamily: font.semiBold, fontSize: 13 },
  intro: { color: colors.muted, fontFamily: font.regular, fontSize: 14, lineHeight: 21 },
  notice: {
    padding: 12,
    borderRadius: 14,
    color: colors.success,
    backgroundColor: colors.successSoft,
    fontFamily: font.semiBold,
  },
  formCard: {
    padding: 16,
    borderRadius: spacing.cardRadius,
    ...glass,
    gap: 13,
    ...spacing.shadow,
  },
  splitFields: { flexDirection: 'row', gap: 10 },
  splitField: { flex: 1 },
  formActions: { gap: 9 },
  error: { color: colors.danger, fontFamily: font.medium, fontSize: 13 },
  listHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  closeButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  eventList: { gap: 10 },
  eventRow: {
    minHeight: 84,
    padding: 9,
    borderRadius: 16,
    ...glass,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    ...spacing.shadow,
  },
  eventImage: { width: 54, height: 64, borderRadius: 9, backgroundColor: colors.primarySoft },
  eventCopy: { flex: 1, gap: 1 },
  eventTitle: { color: colors.navy, fontFamily: font.semiBold, fontSize: 15 },
  eventSubtitle: { color: colors.text, fontFamily: font.regular, fontSize: 12 },
  eventMeta: { color: colors.muted, fontFamily: font.regular, fontSize: 11 },
  iconButton: { width: 34, height: 40, alignItems: 'center', justifyContent: 'center' },
  deletePrompt: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.overlay,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deleteText: { color: colors.navy, fontFamily: font.semiBold, fontSize: 13 },
  deleteConfirm: { color: colors.danger, fontFamily: font.bold, fontSize: 13 },
  cancelText: { color: colors.muted, fontFamily: font.medium, fontSize: 13 },
  empty: { color: colors.muted, fontFamily: font.regular, textAlign: 'center', paddingVertical: 28 },
}));
