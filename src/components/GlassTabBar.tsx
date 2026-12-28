import type { Tabs } from 'expo-router';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, glassStrong, themedStyles } from '../theme';
import { Icon, type IconName } from './Icon';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const BAR_HEIGHT = 58;
const BAR_PADDING = 8;
const PILL_WIDTH = 60;
const PILL_HEIGHT = 36;
const ICON_SIZE = 26;
const useNative = Platform.OS !== 'web';

/**
 * Barra inferior flotante de vidrio con indicador animado:
 * la píldora se desliza (spring) hasta la pestaña elegida, se estira mientras viaja
 * y el ícono activo "rebota".
 *
 * El layout no depende de useWindowDimensions (en la web el HTML se pre-renderiza sin
 * conocer el ancho): la barra usa ancho relativo y la píldora se posiciona al medirse.
 */
export function GlassTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  icons,
}: TabBarProps & { icons: Record<string, IconName> }) {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const [position] = useState(() => new Animated.Value(0));
  const [stretch] = useState(() => new Animated.Value(1));
  const placed = useRef(false);

  const itemWidth = barWidth > 0 ? (barWidth - BAR_PADDING * 2) / state.routes.length : 0;
  const pillX = BAR_PADDING + state.index * itemWidth + (itemWidth - PILL_WIDTH) / 2;

  useEffect(() => {
    if (!itemWidth) return;
    if (!placed.current) {
      // Primera medición: ubicar sin animar.
      position.setValue(pillX);
      placed.current = true;
      return;
    }
    Animated.parallel([
      Animated.spring(position, { toValue: pillX, useNativeDriver: useNative, damping: 16, stiffness: 180, mass: 0.8 }),
      Animated.sequence([
        Animated.timing(stretch, { toValue: 1.35, duration: 120, useNativeDriver: useNative }),
        Animated.spring(stretch, { toValue: 1, useNativeDriver: useNative, damping: 10, stiffness: 200 }),
      ]),
    ]).start();
  }, [pillX, itemWidth, position, stretch]);

  return (
    <View pointerEvents="box-none" style={[styles.dock, { bottom: Math.max(insets.bottom, 12) }]}>
      <View
        style={[{ ...glassStrong }, styles.bar]}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      >
        {itemWidth ? (
          <Animated.View
            pointerEvents="none"
            style={[styles.pill, { transform: [{ translateX: position }, { scaleX: stretch }] }]}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? options.title ?? route.name}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              style={styles.item}
            >
              <TabIcon name={icons[route.name] ?? 'home'} focused={focused} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  const [bounce] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!focused) return;
    bounce.setValue(0.82);
    Animated.spring(bounce, { toValue: 1, useNativeDriver: useNative, damping: 8, stiffness: 220 }).start();
  }, [focused, bounce]);

  return (
    <Animated.View style={{ transform: [{ scale: bounce }] }}>
      <Icon name={name} color={focused ? colors.primary : colors.navy} filled={focused} size={ICON_SIZE} />
    </Animated.View>
  );
}

const styles = themedStyles(() => ({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: 520,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    paddingHorizontal: BAR_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    position: 'absolute',
    left: 0,
    top: (BAR_HEIGHT - PILL_HEIGHT) / 2 - 1,
    width: PILL_WIDTH,
    height: PILL_HEIGHT,
    borderRadius: PILL_HEIGHT / 2,
    backgroundColor: colors.primarySoft,
  },
  item: {
    flex: 1,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
