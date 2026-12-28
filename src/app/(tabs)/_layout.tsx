import { Tabs } from 'expo-router';
import { GlassTabBar } from '../../components/GlassTabBar';
import { useT } from '../../i18n/useT';
import { colors } from '../../theme';

const icons = {
  index: 'home',
  events: 'calendar-month',
  community: 'groups',
  tickets: 'confirmation-number',
  chat: 'forum',
} as const;

export default function TabLayout() {
  // Suscribe el layout al tema y al idioma para redibujar la barra al cambiarlos.
  const { t } = useT();

  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} icons={icons} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabExplore'), tabBarAccessibilityLabel: t('tabExplore') }} />
      <Tabs.Screen name="events" options={{ title: t('tabEvents'), tabBarAccessibilityLabel: t('tabEvents') }} />
      <Tabs.Screen name="community" options={{ title: t('tabCommunity'), tabBarAccessibilityLabel: t('tabCommunity') }} />
      <Tabs.Screen name="tickets" options={{ title: t('tabTickets'), tabBarAccessibilityLabel: t('tabTickets') }} />
      <Tabs.Screen name="chat" options={{ title: t('tabMessages'), tabBarAccessibilityLabel: t('tabMessages') }} />
    </Tabs>
  );
}
