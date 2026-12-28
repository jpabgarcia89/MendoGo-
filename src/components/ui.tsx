import { GlassBackdrop } from './Glass';
import type { EventThemeKey } from '../data/eventTheme';
import { Icon, type IconName } from './Icon';
import {
  Image,
  Pressable,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRef, type ReactNode } from 'react';
import { router } from 'expo-router';
import Reanimated, { useAnimatedScrollHandler, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { colors, font, spacing, glass, themedStyles } from '../theme';
import { useAppStore } from '../state/store';
import { useT } from '../i18n/useT';
import { LanguagePicker } from './LanguagePicker';

type PageProps = {
  children: ReactNode;
  header?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /**
   * Si se pasa, la página publica su desplazamiento vertical (para efectos ligados al scroll).
   * Es un valor compartido de Reanimated: se actualiza en el hilo de la interfaz, sin pasar por JS.
   */
  scrollY?: SharedValue<number>;
  /** Informa el desplazamiento máximo posible (alto del contenido − alto visible). */
  onMaxScroll?: (max: number) => void;
  /** Tema del fondo (fiesta, bodega o familia): las esferas se funden a sus colores. */
  theme?: EventThemeKey | null;
};

export function Page({ children, header, contentStyle, scrollY, onMaxScroll, theme }: PageProps) {
  const sizes = useRef({ content: 0, viewport: 0 });
  const ownScrollY = useSharedValue(0);
  const scrollTarget = scrollY ?? ownScrollY;
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollTarget.value = event.contentOffset.y;
  });
  const report = () => {
    const { content, viewport } = sizes.current;
    if (onMaxScroll && content && viewport) onMaxScroll(Math.max(0, content - viewport));
  };
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <GlassBackdrop theme={theme}>
        {header ? <View style={styles.pageInner}>{header}</View> : null}
        <Reanimated.ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.pageContent, contentStyle]}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onLayout={(e) => {
            sizes.current.viewport = e.nativeEvent.layout.height;
            report();
          }}
          onContentSizeChange={(_w, h) => {
            sizes.current.content = h;
            report();
          }}
          onScroll={onScroll}
        >
          <View style={styles.pageInner}>{children}</View>
        </Reanimated.ScrollView>
      </GlassBackdrop>
    </SafeAreaView>
  );
}

type AppHeaderProps = {
  title?: string;
  back?: boolean;
  onBack?: () => void;
};

export function AppHeader({ title, back, onBack }: AppHeaderProps) {
  const { user, themeMode, toggleTheme } = useAppStore();
  const { t } = useT();
  const isDark = themeMode === 'dark';
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('back')}
            hitSlop={10}
            onPress={() => (onBack ? onBack() : router.back())}
            style={styles.iconButton}
          >
            <Icon name="arrow-back" size={25} color={colors.navy} />
          </Pressable>
        ) : (
          // Sin flecha de volver, a la izquierda va el idioma (equilibra el modo y el perfil de la derecha).
          <LanguagePicker />
        )}
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)')} style={styles.wordmark}>
        <Text style={styles.wordmarkText}>{title ?? 'MendoGo!'}</Text>
      </Pressable>
      <View style={[styles.headerSide, styles.headerRight]}>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: isDark }}
          accessibilityLabel={isDark ? t('switchToLight') : t('switchToDark')}
          hitSlop={6}
          onPress={toggleTheme}
          style={({ pressed }) => [styles.themeToggle, pressed && styles.buttonPressed]}
        >
          <Icon name={isDark ? 'light-mode' : 'dark-mode'} size={28} color={colors.navy} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={user ? t('accountOf', { name: user.name }) : t('signIn')}
          onPress={() => router.push('/login')}
        >
          {user ? (
            <View style={styles.avatarInitial}>
              <Text style={styles.avatarInitialText}>{user.name.charAt(0).toUpperCase()}</Text>
            </View>
          ) : (
            <Image source={require('../../assets/figma/avatar-boris.png')} style={styles.avatar} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'text';
  disabled?: boolean;
  icon?: IconName;
  /** Relleno del botón principal (p. ej. el color del tema del evento). */
  color?: string;
};

export function Button({ label, onPress, variant = 'primary', disabled = false, icon, color }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'text' && styles.buttonText,
        variant === 'primary' && color ? { backgroundColor: color } : null,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}
    >
      {icon ? (
        <Icon
          name={icon}
          size={19}
          color={variant === 'primary' ? colors.onPrimary : colors.navy}
        />
      ) : null}
      <Text style={[styles.buttonLabel, variant !== 'primary' && styles.buttonLabelSecondary]}>
        {label}
      </Text>
    </Pressable>
  );
}

type SearchFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
};

export function SearchField({ value, onChangeText, placeholder }: SearchFieldProps) {
  const { t } = useT();
  placeholder ??= t('searchEvents');
  return (
    <View style={styles.searchField}>
      <Icon name="search" size={23} color={colors.text} />
      <TextInput
        accessibilityLabel={placeholder}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        style={styles.searchInput}
        value={value}
      />
      {value.length > 0 ? (
        <Pressable accessibilityLabel={t('clearSearch')} onPress={() => onChangeText('')}>
          <Icon name="close" size={20} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'email-address' | 'number-pad';
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
  multiline?: boolean;
};

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
  autoCapitalize = 'sentences',
  maxLength,
  multiline = false,
}: FieldProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        keyboardType={keyboardType}
        maxLength={maxLength}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder ?? label}
        placeholderTextColor="#7A7FA2"
        secureTextEntry={secureTextEntry}
        style={[styles.fieldInput, multiline && styles.fieldMultiline]}
        value={value}
      />
    </View>
  );
}

export function SectionTitle({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && onPress ? (
        <Pressable accessibilityRole="button" onPress={onPress}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
  onPress,
}: {
  icon: IconName;
  title: string;
  message: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={30} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      {action && onPress ? <Button label={action} onPress={onPress} /> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pageContent: {
    paddingHorizontal: spacing.page,
    paddingTop: 10,
    paddingBottom: 120, // espacio para la barra flotante
    alignItems: 'center',
  },
  pageInner: {
    width: '100%',
    maxWidth: 1040,
    gap: 18,
  },
  header: {
    height: 56,
    paddingHorizontal: spacing.page,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSide: {
    width: 88,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    justifyContent: 'flex-end',
    gap: 10,
  },
  // Sin píldora ni marco: sólo el ícono sobre el fondo (el área táctil sigue siendo de 38 px).
  themeToggle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  // Nombre de la app directo sobre el fondo, sin píldora ni marco.
  wordmark: {
    minWidth: 96,
    height: 36,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkText: {
    fontFamily: font.bold,
    fontSize: 19,
    letterSpacing: 0.2,
    color: colors.navy,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  avatarInitial: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy,
  },
  avatarInitialText: {
    color: colors.surface,
    fontFamily: font.bold,
    fontSize: 16,
  },
  button: {
    minHeight: 52,
    paddingHorizontal: 22,
    borderRadius: 26,
    backgroundColor: colors.primaryFill,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    ...spacing.shadow,
  },
  buttonSecondary: {
    ...glass,
    borderWidth: 1,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonLabel: {
    color: colors.surface,
    fontFamily: font.semiBold,
    fontSize: 16,
  },
  buttonLabelSecondary: {
    color: colors.navy,
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  searchField: {
    height: 52,
    paddingHorizontal: 16,
    borderRadius: 26,
    ...glass,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 16,
  },
  fieldWrap: {
    gap: 7,
  },
  fieldLabel: {
    fontFamily: font.semiBold,
    fontSize: 14,
    color: colors.navy,
  },
  fieldInput: {
    minHeight: 52,
    borderRadius: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.line,
    ...glass,
    color: colors.text,
    fontFamily: font.regular,
    fontSize: 16,
  },
  fieldMultiline: {
    minHeight: 112,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  sectionTitleRow: {
    zIndex: 2, // por encima del margen de sombra del carrusel, para que "Ver todos" reciba el toque
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: font.bold,
    fontSize: 24,
    color: colors.navy,
  },
  sectionAction: {
    color: colors.primary,
    fontFamily: font.semiBold,
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 52,
    gap: 12,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: colors.navy,
    fontFamily: font.bold,
    fontSize: 22,
    textAlign: 'center',
  },
  emptyMessage: {
    color: colors.muted,
    fontFamily: font.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 8,
  },
}));
