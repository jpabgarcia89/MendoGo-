import { Icon } from '../../components/Icon';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader, Page, SearchField, SectionTitle } from '../../components/ui';
import { colors, font, themedStyles } from '../../theme';
import { type MessageKey } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';

const conversations: { id: string; name: string; preview: MessageKey; initial: string }[] = [
  { id: 'susana', name: 'Susana Oria', preview: 'seedSusana', initial: 'S' },
  { id: 'armando', name: 'Armando Esteban Quito', preview: 'seedArmando', initial: 'A' },
  { id: 'elbarto', name: 'El Barto', preview: 'seedBarto', initial: 'B' },
  { id: 'aitor', name: 'Aitor Menta', preview: 'seedAitor', initial: 'A' },
];

export default function ChatListScreen() {
  const [query, setQuery] = useState('');
  const { messages } = useAppStore();
  const { t, language } = useT();
  const filtered = useMemo(
    () => conversations.filter((conversation) =>
      `${conversation.name} ${t(conversation.preview)}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    ),
    // language: las vistas previas cambian con el idioma
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, language],
  );

  return (
    <Page header={<AppHeader />}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>{t('yourPeopleMusic')}</Text>
        <SectionTitle title={t('messages')} />
      </View>
      <SearchField onChangeText={setQuery} placeholder={t('searchConversation')} value={query} />
      <View style={styles.list}>
        {filtered.map((conversation) => {
          const latest = messages[conversation.id]?.at(-1)?.text ?? t(conversation.preview);
          return (
            <Pressable
              accessibilityRole="button"
              key={conversation.id}
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: conversation.id } })}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{conversation.initial}</Text>
              </View>
              <View style={styles.copy}>
                <Text numberOfLines={1} style={styles.name}>{conversation.name}</Text>
                <Text numberOfLines={1} style={styles.preview}>{latest}</Text>
              </View>
              <Icon name="chevron-right" size={23} color={colors.muted} />
            </Pressable>
          );
        })}
        {!filtered.length ? (
          <View style={styles.noResults}>
            <Icon name="forum" size={28} color={colors.primary} />
            <Text style={styles.noResultsText}>{t('noConversations')}</Text>
          </View>
        ) : null}
      </View>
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
  list: {
    gap: 6,
  },
  row: {
    minHeight: 70,
    paddingVertical: 8,
    paddingHorizontal: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.surface,
    fontFamily: font.bold,
    fontSize: 16,
  },
  copy: {
    flex: 1,
    gap: 1,
  },
  name: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  preview: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 13,
  },
  noResults: {
    paddingVertical: 44,
    alignItems: 'center',
    gap: 9,
  },
  noResultsText: {
    color: colors.muted,
    fontFamily: font.regular,
  },
  pressed: {
    opacity: 0.78,
  },
}));
