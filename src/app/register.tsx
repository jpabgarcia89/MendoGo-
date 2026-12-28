import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AppHeader, Button, Field, Page } from '../components/ui';
import { t } from '../i18n';
import { useT } from '../i18n/useT';
import { useAppStore } from '../state/store';
import { colors, font, themedStyles } from '../theme';

export default function RegisterScreen() {
  const { signIn } = useAppStore();
  useT();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function submit() {
    const normalizedEmail = email.trim().toLowerCase();
    if (name.trim().length < 2) {
      setError(t('enterName'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(t('invalidEmail'));
      return;
    }
    if (password.length < 4) {
      setError(t('choosePassword'));
      return;
    }
    setError('');
    signIn({ name: name.trim(), email: normalizedEmail });
    router.replace('/(tabs)');
  }

  return (
    <Page header={<AppHeader back />}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>{t('nextPlanStarts')}</Text>
        <Text style={styles.title}>{t('joinMendoGo')}</Text>
        <Text style={styles.subtitle}>{t('registerIntro')}</Text>
      </View>
      <View style={styles.form}>
        <Field label={t('name')} onChangeText={setName} placeholder={t('namePlaceholder')} value={name} />
        <Field
          autoCapitalize="none"
          keyboardType="email-address"
          label={t('email')}
          onChangeText={setEmail}
          placeholder={t('emailPlaceholder')}
          value={email}
        />
        <Field
          autoCapitalize="none"
          label={t('password')}
          onChangeText={setPassword}
          placeholder={t('passwordMinPlaceholder')}
          secureTextEntry
          value={password}
        />
        {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
        <Button label={t('createDemoAccount')} onPress={submit} />
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/login')} style={styles.loginLink}>
        <Text style={styles.loginText}>{t('haveAccount')} <Text style={styles.loginStrong}>{t('signInShort')}</Text></Text>
      </Pressable>
      <View style={styles.privacy}>
        <Text style={styles.privacyText}>{t('profileLocalNote')}</Text>
      </View>
    </Page>
  );
}

const styles = themedStyles(() => ({
  hero: {
    marginTop: 22,
    gap: 5,
  },
  eyebrow: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 14,
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 34,
    lineHeight: 40,
  },
  subtitle: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 21,
  },
  form: {
    marginTop: 14,
    gap: 15,
  },
  error: {
    marginTop: -8,
    color: colors.danger,
    fontFamily: font.medium,
    fontSize: 13,
  },
  loginLink: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  loginText: {
    color: colors.navy,
    fontFamily: font.regular,
    fontSize: 13,
  },
  loginStrong: {
    fontFamily: font.bold,
  },
  privacy: {
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  privacyText: {
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 12,
    textAlign: 'center',
  },
}));
