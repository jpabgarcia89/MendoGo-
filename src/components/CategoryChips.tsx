import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { colors, font, glass, themedStyles } from '../theme';

type Layout = { x: number; width: number };

// Lugar libre arriba/abajo de las píldoras dentro de la fila: el ScrollView horizontal recorta lo que
// se sale y la sombra de la píldora activa quedaba cortada en línea recta. Los márgenes negativos
// lo compensan, así la fila ocupa lo mismo que antes. (La sombra va sobre todo hacia abajo.)
const ROOM_TOP = 8;
const ROOM_BOTTOM = 24;
const BASE_PAD = 4;

/**
 * Filtros en píldoras con indicador "liquid glass": la píldora de color viaja hasta la elegida,
 * el borde que va adelante se mueve más rápido que el de atrás (se estira como una gota)
 * y al llegar se reacomoda con un leve rebote.
 */
export function CategoryChips({
  categories,
  active,
  onChange,
  compact = false,
  labels,
}: {
  categories: string[];
  active: string;
  onChange: (category: string) => void;
  /** Versión más chica (fila secundaria, p. ej. el filtro de fecha). */
  compact?: boolean;
  /** Texto a mostrar por clave, si no es la clave misma. */
  labels?: Record<string, string>;
}) {
  const [layouts, setLayouts] = useState<Record<string, Layout>>({});
  const [left] = useState(() => new Animated.Value(0));
  const [right] = useState(() => new Animated.Value(0));
  const placed = useRef(false);
  const lastX = useRef(0);
  const target = layouts[active];
  // El texto/fondo de la elegida cambia cuando la píldora ya llegó (evita texto blanco sobre fondo claro).
  const [shown, setShown] = useState(active);
  useEffect(() => {
    const t = setTimeout(() => setShown(active), 140);
    return () => clearTimeout(t);
  }, [active]);

  useEffect(() => {
    if (!target) return;
    const toLeft = target.x;
    const toRight = target.x + target.width;
    if (!placed.current) {
      left.setValue(toLeft);
      right.setValue(toRight);
      placed.current = true;
      lastX.current = toLeft;
      return;
    }
    const movingRight = toLeft > lastX.current;
    lastX.current = toLeft;
    const fast = { damping: 18, stiffness: 320, mass: 0.7, useNativeDriver: false };
    const slow = { damping: 16, stiffness: 140, mass: 0.9, useNativeDriver: false };
    Animated.parallel([
      Animated.spring(left, { toValue: toLeft, ...(movingRight ? slow : fast) }),
      Animated.spring(right, { toValue: toRight, ...(movingRight ? fast : slow) }),
    ]).start();
  }, [target, left, right]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
      contentContainerStyle={styles.row}
    >
      {target ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.indicator, { left, width: Animated.subtract(right, left) }]}
        />
      ) : null}
      {categories.map((category) => {
        const selected = category === shown;
        return (
          <Pressable
            key={category}
            accessibilityRole="button"
            accessibilityState={{ selected: category === active }}
            onPress={() => onChange(category)}
            onLayout={(e) => {
              const { x, width } = e.nativeEvent.layout;
              setLayouts((current) =>
                current[category]?.x === x && current[category]?.width === width
                  ? current
                  : { ...current, [category]: { x, width } },
              );
            }}
            style={[styles.chip, compact && styles.chipCompact, selected && styles.chipActive]}
          >
            <View>
              <Text style={[styles.chipText, compact && styles.chipTextCompact, selected && styles.chipTextActive]}>
                {labels?.[category] ?? category}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = themedStyles(() => ({
  // La fila llega hasta los bordes de la pantalla (sin corte seco en el margen).
  bleed: {
    marginHorizontal: -16,
    marginTop: BASE_PAD - ROOM_TOP,
    marginBottom: BASE_PAD - ROOM_BOTTOM,
  },
  row: {
    gap: 8,
    paddingTop: ROOM_TOP,
    paddingBottom: ROOM_BOTTOM,
    paddingHorizontal: 16,
  },
  chip: {
    ...glass,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    boxShadow: 'none',
  },
  chipCompact: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipTextCompact: {
    fontSize: 12,
  },
  indicator: {
    position: 'absolute',
    top: ROOM_TOP,
    bottom: ROOM_BOTTOM,
    borderRadius: 20,
    backgroundColor: colors.primaryFill,
    // brillo interior + sombra de color: efecto vidrio líquido
    boxShadow:
      'inset 0px 1px 1px 0px rgba(255,255,255,0.45), inset 0px -2px 6px 0px rgba(0,0,0,0.12), 0px 6px 16px -4px rgba(91,76,240,0.55)',
  },
  chipText: {
    color: colors.navy,
    fontFamily: font.medium,
    fontSize: 13,
  },
  // La activa queda transparente: se ve la píldora violeta que viaja por debajo.
  chipActive: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  chipTextActive: {
    color: colors.onPrimary,
    fontFamily: font.semiBold,
  },
}));
