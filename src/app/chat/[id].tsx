import { Icon } from '../../components/Icon';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/ui';
import { type MessageKey } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useAppStore } from '../../state/store';
import { colors, font, glass, themedStyles } from '../../theme';

// name: nombre propio (no se traduce) o clave del círculo; seed: primer mensaje de la conversación.
const contacts: Record<string, { name: string; nameKey?: MessageKey; initial: string; seed: MessageKey }> = {
  susana: { name: 'Susana Oria', initial: 'S', seed: 'seedSusana' },
  armando: { name: 'Armando Esteban Quito', initial: 'A', seed: 'seedArmando' },
  elbarto: { name: 'El Barto', initial: 'B', seed: 'seedBarto' },
  aitor: { name: 'Aitor Menta', initial: 'A', seed: 'seedAitor' },
  'abel-pintos': { name: '', nameKey: 'circleAbel', initial: 'A', seed: 'seedAbel' },
  electronica: { name: '', nameKey: 'circleElectro', initial: 'E', seed: 'seedElectro' },
  vino: { name: '', nameKey: 'circleWine', initial: 'V', seed: 'seedWine' },
};

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale } = useT();
  const found = contacts[id];
  const contact = found
    ? { ...found, name: found.nameKey ? t(found.nameKey) : found.name, seed: t(found.seed) }
    : { name: t('mendogoCommunity'), initial: 'M', seed: t('seedDefault') };
  const { messages, sendMessage } = useAppStore();
  const [draft, setDraft] = useState('');
  const thread = useMemo(() => {
    const saved = messages[id] ?? [];
    return [
      { id: `seed-${id}`, text: contact.seed, sentAt: new Date().toISOString(), mine: false },
      ...saved,
    ];
  }, [contact.seed, id, messages]);

  function submitMessage() {
    const message = draft.trim();
    if (!message) return;
    sendMessage(id, message);
    setDraft('');
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <AppHeader back onBack={() => router.back()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
        style={styles.keyboard}
      >
        <View style={styles.contactBar}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{contact.initial}</Text>
          </View>
          <View style={styles.contactCopy}>
            <Text style={styles.contactName}>{contact.name}</Text>
            <Text style={styles.contactStatus}>{t('mendogoCommunity')}</Text>
          </View>
          <Icon name="more-vert" size={23} color={colors.navy} />
        </View>
        <ScrollView
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.dateLabel}>{t('today')}</Text>
          {thread.map((message) => (
            <View key={message.id} style={[styles.messageRow, message.mine && styles.messageRowMine]}>
              <View style={[styles.bubble, message.mine ? styles.bubbleMine : styles.bubbleOther]}>
                <Text style={[styles.messageText, message.mine && styles.messageTextMine]}>{message.text}</Text>
                <Text style={[styles.timeText, message.mine && styles.timeTextMine]}>
                  {new Date(message.sentAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={styles.composer}>
          <TextInput
            accessibilityLabel={t('writeMessage')}
            multiline
            onChangeText={setDraft}
            onSubmitEditing={submitMessage}
            placeholder={t('writeMessagePlaceholder')}
            placeholderTextColor={colors.muted}
            returnKeyType="send"
            style={styles.input}
            value={draft}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('sendMessage')}
            disabled={!draft.trim()}
            onPress={submitMessage}
            style={[styles.sendButton, !draft.trim() && styles.sendDisabled]}
          >
            <Icon name="send" size={20} color={colors.onPrimary} />
          </Pressable>
        </View>
        <Text style={styles.demoNote}>{t('messagesLocalNote')}</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = themedStyles(() => ({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboard: {
    flex: 1,
  },
  contactBar: {
    minHeight: 62,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy,
  },
  avatarText: {
    color: colors.surface,
    fontFamily: font.bold,
    fontSize: 16,
  },
  contactCopy: {
    flex: 1,
  },
  contactName: {
    color: colors.navy,
    fontFamily: font.semiBold,
    fontSize: 15,
  },
  contactStatus: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 11,
  },
  messages: {
    padding: 16,
    gap: 12,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  dateLabel: {
    alignSelf: 'center',
    marginBottom: 4,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  messageRowMine: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 12,
    paddingTop: 9,
    paddingBottom: 6,
    borderRadius: 16,
  },
  bubbleOther: {
    borderBottomLeftRadius: 4,
    ...glass,
  },
  bubbleMine: {
    borderBottomRightRadius: 4,
    backgroundColor: colors.navy,
  },
  messageText: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 21,
  },
  messageTextMine: {
    color: colors.surface,
  },
  timeText: {
    alignSelf: 'flex-end',
    marginTop: 2,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 10,
  },
  timeTextMine: {
    color: colors.inverseMuted,
  },
  composer: {
    minHeight: 54,
    paddingHorizontal: 13,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    minHeight: 42,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    borderRadius: 22,
    ...glass,
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 15,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryFill,
  },
  sendDisabled: {
    opacity: 0.45,
  },
  demoNote: {
    paddingBottom: 4,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 10,
    textAlign: 'center',
  },
}));
