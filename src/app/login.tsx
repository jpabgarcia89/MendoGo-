import { Icon } from '../components/Icon';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppHeader, Button, Field, Page } from '../components/ui';
import { t } from '../i18n';
import { useAppStore } from '../state/store';
import { colors, font, themedStyles } from '../theme';

export default function LoginScreen() {
  const params = useLocalSearchParams<{
    next?: string;
    eventId?: string;
    tierId?: string;
    quantity?: string;
  }>();
  const { user, signIn, signOut } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  function finishLogin(name: string, loginEmail: string) {
    signIn({ name, email: loginEmail });
    if (params.next === 'checkout' && params.eventId) {
      router.replace({
        pathname: '/checkout/[id]',
        params: {
          id: params.eventId,
          ticketId: params.tierId ?? '',
          quantity: params.quantity ?? '1',
        },
      });
    } else {
      router.replace('/(tabs)');
    }
  }

  if (user) {
    return (
      <Page header={<AppHeader back />}>
        <View style={styles.account}>
          <View style={styles.accountAvatar}>
            <Text style={styles.accountInitial}>{user.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.title}>{t('helloName', { name: user.name })}</Text>
          <Text style={styles.subtitle}>{user.email}</Text>
          <Text style={styles.demoNote}>{t('demoAccountNote')}</Text>
          <Button
            label={t('signOut')}
            onPress={() => {
              signOut();
              router.replace('/(tabs)');
            }}
            variant="secondary"
          />
        </View>
      </Page>
    );
  }

  function submit() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(t('invalidEmail'));
      return;
    }
    if (password.trim().length < 4) {
      setError(t('passwordMin'));
      return;
    }
    setError('');
    const name = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ');
    finishLogin(name || t('defaultUser'), normalizedEmail);
  }

  return (
    <Page header={<AppHeader back />}>
      <View style={styles.hero}>
        <Text style={styles.title}>{t('hello')}</Text>
        <Text style={styles.subtitle}>{t('loginIntro')}</Text>
      </View>
      <View style={styles.form}>
        <Field
          autoCapitalize="none"
          keyboardType="email-address"
          label={t('email')}
          onChangeText={setEmail}
          placeholder={t('emailPlaceholder')}
          value={email}
        />
        <View style={styles.passwordWrap}>
          <Field
            autoCapitalize="none"
            label={t('password')}
            onChangeText={setPassword}
            placeholder={t('passwordPlaceholder')}
            secureTextEntry={!showPassword}
            value={password}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showPassword ? t('hidePassword') : t('showPassword')}
            onPress={() => setShowPassword((value) => !value)}
            style={styles.eye}
          >
            <Icon name={showPassword ? 'visibility-off' : 'visibility'} size={21} color={colors.navy} />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            Alert.alert(
              t('recoverPassword'),
              t('recoverNotAvailable'),
            )
          }
          style={styles.forgot}
        >
          <Text style={styles.forgotText}>{t('forgotPassword')}</Text>
        </Pressable>
        {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
        <Button label={t('signIn')} onPress={submit} />
      </View>
      <View style={styles.separator}>
        <View style={styles.separatorLine} />
        <Text style={styles.separatorText}>{t('orContinueWith')}</Text>
        <View style={styles.separatorLine} />
      </View>
      <Button
        icon="account-circle"
        label={t('continueDemo')}
        onPress={() => finishLogin(t('demoUser'), 'demo@mendogo.app')}
        variant="secondary"
      />
      <Pressable accessibilityRole="button" onPress={() => router.push('/register')} style={styles.registerLink}>
        <Text style={styles.registerText}>
          {t('noAccount')} <Text style={styles.registerStrong}>{t('signUp')}</Text>
        </Text>
      </Pressable>
      <Text style={styles.demoNote}>{t('localDemoNote')}</Text>
    </Page>
  );
}

const styles = themedStyles(() => ({
  hero: {
    marginTop: 16,
    gap: 2,
  },
  title: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 50,
    lineHeight: 58,
  },
  subtitle: {
    color: colors.navy,
    fontFamily: font.medium,
    fontSize: 17,
    lineHeight: 23,
  },
  form: {
    marginTop: 14,
    gap: 15,
  },
  passwordWrap: {
    position: 'relative',
  },
  eye: {
    position: 'absolute',
    right: 15,
    bottom: 14,
    padding: 3,
  },
  forgot: {
    alignSelf: 'flex-end',
    marginTop: -7,
  },
  forgotText: {
    color: colors.navy,
    fontFamily: font.medium,
    fontSize: 12,
  },
  error: {
    marginTop: -8,
    color: colors.danger,
    fontFamily: font.medium,
    fontSize: 13,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  separatorLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
  },
  separatorText: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 13,
  },
  registerLink: {
    alignItems: 'center',
    paddingVertical: 5,
  },
  registerText: {
    color: colors.navy,
    fontFamily: font.regular,
    fontSize: 13,
  },
  registerStrong: {
    fontFamily: font.bold,
  },
  demoNote: {
    marginTop: -8,
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 11,
    textAlign: 'center',
  },
  account: {
    flex: 1,
    paddingVertical: 45,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  accountAvatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountInitial: {
    color: colors.surface,
    fontFamily: font.bold,
    fontSize: 30,
  },
}));
