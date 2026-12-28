import { BlurTargetView, BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { EVENT_THEMES, type EventThemeKey } from '../data/eventTheme';
import { colors, getThemeMode, glass, themedStyles } from '../theme';

type ViewRef = ComponentRef<typeof View>;

/**
 * Glassmorphism con profundidad real:
 *  - <GlassBackdrop> dibuja las esferas de color difuminadas detrás de toda la pantalla.
 *  - <GlassCard> es vidrio esmerilado: desenfoca ese fondo (backdrop-filter en web,
 *    expo-blur con BlurTargetView en Android 12+), le suma un brillo diagonal y sombra en capas.
 */
const BlurTargetContext = createContext<RefObject<ViewRef | null> | null>(null);

const isAndroid = Platform.OS === 'android';

export function GlassBackdrop({
  children,
  opacity,
  tint,
  theme,
}: {
  children: ReactNode;
  /** Opacidad animable del fondo (la pantalla del evento lo funde sobre la anterior durante el zoom). */
  opacity?: Animated.AnimatedInterpolation<number>;
  /** Colores fijos de las tres esferas (p. ej. el tema del evento en su pantalla). */
  tint?: [string, string, string];
  /**
   * Tema que va cambiando (p. ej. el de la card central del carrusel): las esferas se funden de los
   * colores de un tema a los del otro. null = colores propios de la app.
   */
  theme?: EventThemeKey | null;
}) {
  const targetRef = useRef<ViewRef | null>(null);
  const animated = theme !== undefined;
  const current: OrbLayer = theme ?? 'app';
  const [fades] = useState(() =>
    Object.fromEntries(ORB_LAYERS.map((key) => [key, new Animated.Value(key === current ? 1 : 0)])) as Record<
      OrbLayer,
      Animated.Value
    >,
  );
  useEffect(() => {
    if (!animated) return;
    Animated.parallel(
      ORB_LAYERS.map((key) =>
        Animated.timing(fades[key], {
          toValue: key === current ? 1 : 0,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [animated, current, fades]);

  const orbSet = (colorsFor?: [string, string, string]) => (
    <>
      <View style={[styles.orb, styles.orbViolet, colorsFor && { backgroundColor: colorsFor[0] }]} />
      <View style={[styles.orb, styles.orbCoral, colorsFor && { backgroundColor: colorsFor[1] }]} />
      <View style={[styles.orb, styles.orbAqua, colorsFor && { backgroundColor: colorsFor[2] }]} />
    </>
  );
  const orbs = (
    <Animated.View style={[StyleSheet.absoluteFill, opacity ? { opacity } : null]}>
      <LinearGradient
        colors={colors.bgGradient}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { opacity: colors.orbOpacity }]}>
        {animated
          ? ORB_LAYERS.map((key) => (
              <Animated.View key={key} style={[StyleSheet.absoluteFill, { opacity: fades[key] }]}>
                {orbSet(key === 'app' ? undefined : EVENT_THEMES[key].orbs)}
              </Animated.View>
            ))
          : orbSet(tint)}
      </View>
    </Animated.View>
  );

  return (
    <BlurTargetContext.Provider value={isAndroid ? targetRef : null}>
      {isAndroid ? (
        <BlurTargetView ref={targetRef} pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
          {orbs}
        </BlurTargetView>
      ) : (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
          {orbs}
        </View>
      )}
      {children}
    </BlurTargetContext.Provider>
  );
}

type OrbLayer = EventThemeKey | 'app';
const ORB_LAYERS: OrbLayer[] = ['app', 'fiesta', 'bodega', 'familia'];

/**
 * Card de foto a sangre: la imagen ocupa toda la card (sin marco) y los <GlassCard> hijos
 * desenfocan ESA foto (en Android la foto se vuelve el BlurTargetView de la card).
 */
export function PhotoBlurScope({
  background,
  children,
  style,
}: {
  background: ReactNode;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const targetRef = useRef<ViewRef | null>(null);
  return (
    <View style={style}>
      {isAndroid ? (
        <BlurTargetView ref={targetRef} pointerEvents="none" style={StyleSheet.absoluteFill}>
          {background}
        </BlurTargetView>
      ) : (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {background}
        </View>
      )}
      <BlurTargetContext.Provider value={isAndroid ? targetRef : null}>{children}</BlurTargetContext.Provider>
    </View>
  );
}

type GlassCardProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Intensidad del desenfoque en Android (1-100). */
  intensity?: number;
  /**
   * "surface": vidrio de la interfaz (sigue el tema claro/oscuro).
   * "photo": vidrio oscuro sobre una foto (dentro de <PhotoBlurScope>), con brillo suave.
   */
  tone?: 'surface' | 'photo';
};

export function GlassCard({ children, style, intensity = 45, tone = 'surface' }: GlassCardProps) {
  const target = useContext(BlurTargetContext);
  const radius = StyleSheet.flatten(style)?.borderRadius ?? 24;
  const dark = tone === 'photo' || getThemeMode() === 'dark';
  const sheen: [string, string, string] =
    tone === 'photo'
      ? ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.05)', 'rgba(255,255,255,0)']
      : dark
        ? ['rgba(255,255,255,0.14)', 'rgba(255,255,255,0.04)', 'rgba(255,255,255,0.01)']
        : ['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.12)', 'rgba(255,255,255,0.05)'];

  return (
    <View
      style={[
        { ...glass },
        { borderRadius: radius },
        target ? (tone === 'photo' ? styles.androidPhotoFill : styles.androidFill) : null,
        style,
      ]}
    >
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
        {target ? (
          <BlurView
            blurTarget={target}
            blurMethod="dimezisBlurViewSdk31Plus"
            intensity={intensity}
            tint={dark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {/* Brillo diagonal: la luz entra por arriba a la izquierda */}
        <LinearGradient
          colors={sheen}
          locations={[0, 0.45, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </View>
      {children}
    </View>
  );
}

const blur = (px: number) => ({ filter: `blur(${px}px)` }) as ViewStyle;

const styles = themedStyles(() => ({
  clip: { overflow: 'hidden' },
  // Con blur nativo el fondo propio de la card va casi transparente: el color lo da el desenfoque.
  androidFill: { backgroundColor: getThemeMode() === 'dark' ? 'rgba(20,24,40,0.30)' : 'rgba(255,255,255,0.18)' },
  androidPhotoFill: { backgroundColor: 'rgba(18,20,34,0.18)' },
  orb: { position: 'absolute', ...blur(46) },
  orbViolet: {
    top: 70,
    left: -70,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: colors.primaryFill,
    opacity: 0.55,
  },
  orbCoral: {
    top: 300,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#FF5C8A',
    opacity: 0.42,
  },
  orbAqua: {
    bottom: 40,
    left: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#14B8A6',
    opacity: 0.38,
  },
}));
