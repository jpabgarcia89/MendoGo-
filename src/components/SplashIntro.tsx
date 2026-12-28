import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LogoMark } from './Logo';

// Mismo fondo y tamaño de logo que el splash nativo (app.json → expo-splash-screen), para que el paso
// de uno al otro no se note.
export const SPLASH_BACKGROUND = '#0B0F1A';
const NATIVE_LOGO_SIZE = 180;
const MIN_VISIBLE_MS = 900; // aunque todo cargue al instante, el logo se llega a ver
const MAX_WAIT_MS = 4000; // si algo tarda (sin internet), igual se entra a la app

/**
 * Pantalla de inicio con el logo en grande. Toma la posta del splash nativo, muestra el nombre y,
 * cuando la pantalla de inicio está lista (datos y primeras fotos), se desvanece y deja ver la app ya
 * armada, sin cuadros a medio cargar.
 */
export function SplashIntro({ ready, showName, onDone }: { ready: boolean; showName: boolean; onDone: () => void }) {
  const [mountedAt] = useState(() => Date.now());
  const [timedOut, setTimedOut] = useState(false);
  const [fade] = useState(() => new Animated.Value(1));
  const [grow] = useState(() => new Animated.Value(0));
  const [name] = useState(() => new Animated.Value(0));
  const leaving = ready || timedOut;

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  // El nombre aparece apenas están las fuentes, y el logo crece un poco hacia arriba para hacerle lugar.
  useEffect(() => {
    if (!showName) return;
    // Arranca un instante después de ocultar el splash nativo: si se mueve mientras ese splash todavía
    // se desvanece, por un momento se ven dos logos superpuestos.
    Animated.sequence([
      Animated.delay(320),
      Animated.parallel([
        Animated.timing(name, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(grow, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  }, [showName, name, grow]);

  useEffect(() => {
    if (!leaving) return;
    const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - mountedAt));
    const timer = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: 380, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(
        () => onDone(),
      );
    }, wait);
    return () => clearTimeout(timer);
  }, [leaving, mountedAt, fade, onDone]);

  const logoScale = grow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const logoShift = grow.interpolate({ inputRange: [0, 1], outputRange: [0, -36] });
  const nameShift = name.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });
  const exitScale = fade.interpolate({ inputRange: [0, 1], outputRange: [1.06, 1] });

  return (
    <Animated.View
      // Se oculta el splash nativo recién cuando esta pantalla ya está dibujada: no queda ningún hueco.
      onLayout={() => SplashScreen.hide()}
      pointerEvents={leaving ? 'none' : 'auto'}
      style={[styles.root, { opacity: fade }]}
    >
      <Animated.View style={{ alignItems: 'center', transform: [{ scale: exitScale }] }}>
        <Animated.View style={{ transform: [{ translateY: logoShift }, { scale: logoScale }] }}>
          <LogoMark size={NATIVE_LOGO_SIZE} color="#FFFFFF" />
        </Animated.View>
        <View style={styles.nameSlot}>
          {showName ? (
            <Animated.View style={{ opacity: name, transform: [{ translateY: nameShift }] }}>
              <Text style={styles.name}>
                Mendo<Text style={styles.nameAccent}>Go!</Text>
              </Text>
            </Animated.View>
          ) : null}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    elevation: 1000,
    backgroundColor: SPLASH_BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Lugar reservado para el nombre (el logo queda centrado igual que en el splash nativo).
  nameSlot: {
    position: 'absolute',
    top: NATIVE_LOGO_SIZE + 6,
    alignItems: 'center',
    width: 320,
  },
  name: {
    fontFamily: 'Niramit_700Bold',
    fontSize: 46,
    letterSpacing: -0.5,
    color: '#EEF1FA',
  },
  nameAccent: {
    color: '#9F8FFF',
  },
});
