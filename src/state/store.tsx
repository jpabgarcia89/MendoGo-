import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, Platform } from 'react-native';
import { setActiveCatalog, type Catalog } from '../data/catalog';
import { events as seedEvents, isUpcoming, type EventItem } from '../data/events';
import { localizeEvent } from '../data/localize';
import { useCatalog } from '../hooks/useCatalog';
import { deviceLanguage, parseLanguage, setCurrentLanguage, type Language } from '../i18n';
import { applyTheme, type ThemeMode } from '../theme';

const STORAGE_KEY = 'mendogo.demo.v1';

export type User = {
  name: string;
  email: string;
};

export type PurchasedTicket = {
  id: string;
  eventId: string;
  eventTitle: string;
  tierName: string;
  quantity: number;
  total: number;
  purchasedAt: string;
  confirmationCode: string;
};

export type ChatMessage = {
  id: string;
  text: string;
  sentAt: string;
  mine: boolean;
};

type StoredState = {
  user: User | null;
  favorites: string[];
  tickets: PurchasedTicket[];
  messages: Record<string, ChatMessage[]>;
  events: EventItem[];
  themeMode: ThemeMode;
  /** Idioma elegido por el usuario; null = el del teléfono. */
  languageChoice: Language | null;
  /** Ya vio el tutorial de bienvenida ("Cómo funciona"). */
  onboardingDone: boolean;
};

type AppStore = StoredState & {
  /** Idioma en uso (el elegido o, si no eligió, el del teléfono). */
  language: Language;
  setLanguage: (language: Language | null) => void;
  finishOnboarding: () => void;
  hydrated: boolean;
  toggleTheme: () => void;
  addEvent: (event: EventItem) => void;
  updateEvent: (event: EventItem) => void;
  deleteEvent: (eventId: string) => void;
  signIn: (user: User) => void;
  signOut: () => void;
  toggleFavorite: (eventId: string) => void;
  addTicket: (ticket: Omit<PurchasedTicket, 'id' | 'purchasedAt' | 'confirmationCode'>) => PurchasedTicket;
  sendMessage: (conversationId: string, text: string) => void;
};

const initialState: StoredState = {
  user: null,
  favorites: [],
  tickets: [],
  messages: {},
  events: seedEvents,
  // Siempre arranca en claro para que coincida con el HTML pre-renderizado de la web;
  // la preferencia guardada (o la del sistema) se aplica al hidratar.
  themeMode: 'light',
  languageChoice: null,
  onboardingDone: false,
};

const systemThemeMode = (): ThemeMode => (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light');

const AppStoreContext = createContext<AppStore | null>(null);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isUser = (value: unknown): value is User =>
  isRecord(value) && typeof value.name === 'string' && typeof value.email === 'string';

const isTicket = (value: unknown): value is PurchasedTicket =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.eventId === 'string' &&
  typeof value.eventTitle === 'string' &&
  typeof value.tierName === 'string' &&
  typeof value.quantity === 'number' &&
  typeof value.total === 'number' &&
  typeof value.purchasedAt === 'string' &&
  typeof value.confirmationCode === 'string';

const isMessage = (value: unknown): value is ChatMessage =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.text === 'string' &&
  typeof value.sentAt === 'string' &&
  typeof value.mine === 'boolean';

function parseStoredState(raw: string): Omit<StoredState, 'events'> {
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed)) {
    throw new Error('Stored MendoGo data is not an object.');
  }

  const messages: Record<string, ChatMessage[]> = {};
  if (isRecord(parsed.messages)) {
    for (const [conversationId, conversationMessages] of Object.entries(parsed.messages)) {
      if (Array.isArray(conversationMessages)) {
        messages[conversationId] = conversationMessages.filter(isMessage);
      }
    }
  }

  return {
    user: isUser(parsed.user) ? parsed.user : null,
    favorites: Array.isArray(parsed.favorites)
      ? parsed.favorites.filter((value): value is string => typeof value === 'string')
      : [],
    tickets: Array.isArray(parsed.tickets) ? parsed.tickets.filter(isTicket) : [],
    messages,
    // Los eventos no se leen de acá: vienen de useCatalog (o, si no hay catálogo, de la app).
    themeMode: parsed.themeMode === 'dark' || parsed.themeMode === 'light' ? parsed.themeMode : systemThemeMode(),
    languageChoice: parseLanguage(parsed.languageChoice),
    onboardingDone: parsed.onboardingDone === true,
  };
}

export function AppStoreProvider({ children }: React.PropsWithChildren) {
  const [state, setState] = useState<StoredState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  // Aplica la paleta y el idioma antes de que se dibujen los hijos (idempotente).
  applyTheme(state.themeMode);
  const language = state.languageChoice ?? deviceLanguage();
  setCurrentLanguage(language);
  const { catalog, ready: catalogReady } = useCatalog();
  setActiveCatalog(catalog);
  const [appliedCatalog, setAppliedCatalog] = useState<Catalog | null>(null);
  if (catalog && catalog !== appliedCatalog) {
    setAppliedCatalog(catalog);
    setState((current) => ({ ...current, events: catalog.events }));
  }

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved && active) {
          const restored = parseStoredState(saved);
          setState((current) => ({ ...restored, events: current.events }));
        } else if (active && systemThemeMode() === 'dark') {
          setState((current) => ({ ...current, themeMode: 'dark' }));
        }
      } catch (error) {
        console.error('Unable to restore MendoGo demo data.', error);
      } finally {
        if (active) {
          setHydrated(true);
        }
      }
    }

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((error: unknown) => {
      console.error('Unable to save MendoGo demo data.', error);
    });
  }, [hydrated, state]);

  const addEvent = useCallback((event: EventItem) => {
    setState((current) => ({ ...current, events: [event, ...current.events] }));
  }, []);

  const updateEvent = useCallback((event: EventItem) => {
    setState((current) => ({
      ...current,
      events: current.events.map((item) => (item.id === event.id ? event : item)),
    }));
  }, []);

  const deleteEvent = useCallback((eventId: string) => {
    setState((current) => ({
      ...current,
      events: current.events.filter((event) => event.id !== eventId),
      favorites: current.favorites.filter((id) => id !== eventId),
    }));
  }, []);

  const setLanguage = useCallback((languageChoice: Language | null) => {
    setState((current) => ({ ...current, languageChoice }));
  }, []);

  const finishOnboarding = useCallback(() => {
    setState((current) => ({ ...current, onboardingDone: true }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((current) => ({ ...current, themeMode: current.themeMode === 'dark' ? 'light' : 'dark' }));
  }, []);

  const signIn = useCallback((user: User) => {
    setState((current) => ({ ...current, user }));
  }, []);

  const signOut = useCallback(() => {
    setState((current) => ({ ...current, user: null }));
  }, []);

  const toggleFavorite = useCallback((eventId: string) => {
    setState((current) => ({
      ...current,
      favorites: current.favorites.includes(eventId)
        ? current.favorites.filter((id) => id !== eventId)
        : [...current.favorites, eventId],
    }));
  }, []);

  const addTicket = useCallback(
    (ticket: Omit<PurchasedTicket, 'id' | 'purchasedAt' | 'confirmationCode'>) => {
      const now = new Date();
      const purchased: PurchasedTicket = {
        ...ticket,
        id: `${ticket.eventId}-${now.getTime()}`,
        purchasedAt: now.toISOString(),
        confirmationCode: `SM-${now.getTime().toString().slice(-6)}`,
      };
      setState((current) => ({ ...current, tickets: [purchased, ...current.tickets] }));
      return purchased;
    },
    [],
  );

  const sendMessage = useCallback((conversationId: string, text: string) => {
    const message: ChatMessage = {
      id: `${Date.now()}`,
      text,
      sentAt: new Date().toISOString(),
      mine: true,
    };
    setState((current) => ({
      ...current,
      messages: {
        ...current.messages,
        [conversationId]: [...(current.messages[conversationId] ?? []), message],
      },
    }));
  }, []);

  // Sólo eventos que no terminaron, ordenados por fecha y en el idioma activo.
  // Se recalcula al cambiar de día o de idioma.
  const today = toIsoDay(new Date());
  const upcomingEvents = useMemo(
    () =>
      state.events
        .filter((event) => isUpcoming(event, today))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
        .map((event) => localizeEvent(event, language)),
    [state.events, today, language],
  );

  const value = useMemo(
    () => ({
      ...state,
      events: upcomingEvents,
      language,
      setLanguage,
      finishOnboarding,
      hydrated,
      toggleTheme,
      addEvent,
      updateEvent,
      deleteEvent,
      signIn,
      signOut,
      toggleFavorite,
      addTicket,
      sendMessage,
    }),
    [state, upcomingEvents, language, setLanguage, finishOnboarding, hydrated, toggleTheme, addEvent, updateEvent, deleteEvent, signIn, signOut, toggleFavorite, addTicket, sendMessage],
  );

  // En el teléfono no se dibuja nada hasta leer lo guardado (milisegundos): si no, el primer cuadro
  // salía en modo claro y recién después pasaba al tema elegido. En la web se mantiene el render
  // inmediato para que coincida con el HTML pre-renderizado.
  if (!(hydrated && catalogReady) && Platform.OS !== 'web') return null;

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

function toIsoDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function useAppStore() {
  const store = useContext(AppStoreContext);
  if (!store) {
    throw new Error('useAppStore must be used inside AppStoreProvider.');
  }
  return store;
}
