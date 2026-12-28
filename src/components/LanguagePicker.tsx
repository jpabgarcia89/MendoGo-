import { useState } from 'react';
import { Modal, Platform, Pressable, Text, View, type ViewStyle } from 'react-native';
import { LANGUAGE_INFO, LANGUAGES, type Language } from '../i18n';
import { useT } from '../i18n/useT';
import { useAppStore } from '../state/store';
import { colors, font, getThemeMode, glassStrong, themedStyles } from '../theme';
import { GlassCard } from './Glass';
import { Icon } from './Icon';

/**
 * Botón de idioma del encabezado (globo + código, p. ej. "EN") que abre un popup de vidrio con
 * los cuatro idiomas y la opción automática (idioma del teléfono). La elección queda guardada.
 */
export function LanguagePicker() {
  const { t, language } = useT();
  const { languageChoice, setLanguage } = useAppStore();
  const [open, setOpen] = useState(false);
  const choose = (choice: Language | null) => {
    setLanguage(choice);
    setOpen(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('languageButton', { name: LANGUAGE_INFO[language].name })}
        hitSlop={8}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Icon name="language" size={24} color={colors.navy} />
        <Text style={styles.code}>{LANGUAGE_INFO[language].short}</Text>
      </Pressable>
      <Modal transparent visible={open} animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <View style={styles.root}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={() => setOpen(false)} style={styles.backdrop} />
          <GlassCard style={styles.popup} intensity={70}>
            <View style={styles.header}>
              <Text style={styles.title}>{t('chooseLanguage')}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={8} onPress={() => setOpen(false)} style={styles.close}>
                <Icon name="close" size={20} color={colors.navy} />
              </Pressable>
            </View>
            {LANGUAGES.map((code) => {
              const selected = languageChoice === code;
              return (
                <Pressable
                  key={code}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => choose(code)}
                  style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.pressed]}
                >
                  <Text style={styles.optionCode}>{LANGUAGE_INFO[code].short}</Text>
                  {/* Cada idioma con su propio nombre, para que se reconozca aunque no se entienda el actual. */}
                  <Text style={[styles.optionName, selected && styles.optionNameSelected]}>{LANGUAGE_INFO[code].name}</Text>
                  {selected ? <Icon name="check" size={20} color={colors.primary} /> : null}
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected: languageChoice === null }}
              onPress={() => choose(null)}
              style={({ pressed }) => [styles.option, languageChoice === null && styles.optionSelected, pressed && styles.pressed]}
            >
              <Icon name="smartphone" size={20} color={colors.navy} />
              <Text style={[styles.optionName, languageChoice === null && styles.optionNameSelected]}>{t('languageAuto')}</Text>
              {languageChoice === null ? <Icon name="check" size={20} color={colors.primary} /> : null}
            </Pressable>
            <Text style={styles.note}>{t('contentNote')}</Text>
          </GlassCard>
        </View>
      </Modal>
    </>
  );
}

const styles = themedStyles(() => ({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 40,
    paddingRight: 4,
  },
  code: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 13,
    letterSpacing: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(8,10,22,0.28)',
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' } as ViewStyle)
      : null),
  },
  popup: {
    ...glassStrong,
    backgroundColor: getThemeMode() === 'dark' ? 'rgba(28,33,52,0.84)' : 'rgba(255,255,255,0.74)',
    ...(Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(40px) saturate(170%)', WebkitBackdropFilter: 'blur(40px) saturate(170%)' } as ViewStyle)
      : null),
    width: '100%',
    maxWidth: 360,
    padding: 14,
    paddingTop: 12,
    borderRadius: 26,
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 18,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
  },
  optionCode: {
    width: 26,
    color: colors.muted,
    fontFamily: font.semiBold,
    fontSize: 12,
  },
  optionName: {
    flex: 1,
    color: colors.navy,
    fontFamily: font.medium,
    fontSize: 16,
  },
  optionNameSelected: {
    fontFamily: font.bold,
    color: colors.primary,
  },
  note: {
    marginTop: 4,
    paddingHorizontal: 6,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 12,
    textAlign: 'center',
  },
}));
