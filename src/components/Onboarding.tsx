import { useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EVENT_THEMES, type EventThemeKey } from '../data/eventTheme';
import type { MessageKey } from '../i18n';
import { useT } from '../i18n/useT';
import { useAppStore } from '../state/store';
import { colors, font, themedStyles } from '../theme';
import { GlassBackdrop, GlassCard } from './Glass';
import { Icon, type IconName } from './Icon';
import { LogoMark } from './Logo';
import { Button } from './ui';

type Slide = {
  title: MessageKey;
  text: MessageKey;
  /** Ícono del paso (el primero muestra el logo). */
  icon: IconName | null;
  /** El fondo toma los colores del tema que presenta cada paso. */
  theme: EventThemeKey | null;
};

const SLIDES: Slide[] = [
  { title: 'onb1Title', text: 'onb1Text', icon: null, theme: null },
  { title: 'onb2Title', text: 'onb2Text', icon: 'event', theme: 'fiesta' },
  { title: 'onb3Title', text: 'onb3Text', icon: 'favorite', theme: 'bodega' },
  { title: 'onb4Title', text: 'onb4Text', icon: 'groups', theme: 'familia' },
];

/**
 * Tutorial de bienvenida ("Cómo funciona"): cuatro pasos que se deslizan, se ve una sola vez (la
 * primera vez que se abre la app) y se puede saltar. Queda debajo de la intro del logo, así aparece
 * cuando esa se desvanece.
 */
export function OnboardingGate() {
  const { onboardingDone } = useAppStore();
  if (onboardingDone) return null;
  return <Onboarding />;
}

function Onboarding() {
  const { t } = useT();
  const { finishOnboarding } = useAppStore();
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const [index, setIndex] = useState(0);
  const [fade] = useState(() => new Animated.Value(1));
  const last = index === SLIDES.length - 1;

  const close = () => {
    Animated.timing(fade, { toValue: 0, duration: 320, useNativeDriver: true }).start(() => finishOnboarding());
  };
  const goTo = (next: number) => {
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };
  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <Animated.View style={[styles.root, { opacity: fade }]}>
      <GlassBackdrop theme={SLIDES[index].theme}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.topBar}>
            {!last ? (
              <Pressable accessibilityRole="button" onPress={close} hitSlop={12} style={styles.skip}>
                <Text style={styles.skipLabel}>{t('onbSkip')}</Text>
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onMomentumEnd}
            style={styles.pager}
          >
            {SLIDES.map((slide, i) => (
              <View
                key={slide.title}
                style={[styles.slide, { width }]}
                accessible
                accessibilityLabel={`${t('onbStep', { n: i + 1, total: SLIDES.length })}. ${t(slide.title)}. ${t(slide.text)}`}
              >
                <GlassCard style={styles.badge}>
                  {slide.icon ? (
                    <Icon
                      name={slide.icon}
                      size={64}
                      color={slide.theme ? EVENT_THEMES[slide.theme].fill : colors.primary}
                    />
                  ) : (
                    <LogoMark size={112} color={colors.navy} />
                  )}
                </GlassCard>
                <Text style={styles.title}>{t(slide.title)}</Text>
                <Text style={styles.text}>{t(slide.text)}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.dots}>
              {SLIDES.map((slide, i) => (
                <View
                  key={slide.title}
                  style={[
                    styles.dot,
                    i === index && styles.dotActive,
                    i === index && slide.theme ? { backgroundColor: EVENT_THEMES[slide.theme].fill } : null,
                  ]}
                />
              ))}
            </View>
            <Button
              label={last ? t('onbStart') : t('onbNext')}
              icon={last ? undefined : 'arrow-forward'}
              color={SLIDES[index].theme ? EVENT_THEMES[SLIDES[index].theme].fill : undefined}
              onPress={() => (last ? close() : goTo(index + 1))}
            />
          </View>
        </SafeAreaView>
      </GlassBackdrop>
    </Animated.View>
  );
}

const styles = themedStyles(() => ({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 900,
    elevation: 900,
    backgroundColor: colors.background,
  },
  safe: { flex: 1 },
  topBar: { height: 48, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 20 },
  skip: { paddingVertical: 6, paddingHorizontal: 10 },
  skipLabel: { fontFamily: font.semiBold, fontSize: 16, color: colors.muted },
  pager: { flex: 1 },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  badge: {
    width: 168,
    height: 168,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
  },
  title: {
    fontFamily: font.bold,
    fontSize: 30,
    lineHeight: 36,
    color: colors.navy,
    textAlign: 'center',
    marginBottom: 14,
  },
  text: {
    fontFamily: font.regular,
    fontSize: 17,
    lineHeight: 25,
    color: colors.text,
    textAlign: 'center',
    maxWidth: 340,
  },
  footer: { paddingHorizontal: 24, paddingBottom: 24, gap: 22 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.muted, opacity: 0.35 },
  dotActive: { width: 26, opacity: 1, backgroundColor: colors.primaryFill },
}));
