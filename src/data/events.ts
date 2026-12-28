import { currentLanguage, currentLocale, t } from '../i18n';
import { flyers } from './flyers';
import type { ImageSourcePropType } from 'react-native';
import type { EventThemeKey } from './eventTheme';

export type TicketTier = {
  id: string;
  name: string;
  price: number;
};

/** Grandes grupos de la pestaña Eventos (las píldoras). La categoría es más específica (Rock, Electrónica…). */
export const EVENT_GROUPS = ['Música', 'Excursiones', 'Espectáculos', 'Gastronomía'] as const;
export type EventGroup = (typeof EVENT_GROUPS)[number];

/** Precio publicado por el organizador (si no hay, la app no muestra ninguno). */
export type EventPrice = {
  amount: number;
  /** true: es el precio más bajo ("Desde $7.000"). */
  from?: boolean;
  /** Qué incluye, si se aclara (p. ej. "con materiales y una copa de vino"). */
  note?: string;
};

export type EventItem = {
  id: string;
  title: string;
  subtitle: string;
  /** Grupo de la pestaña Eventos. Si falta (eventos cargados antes), se deduce de la categoría. */
  group?: EventGroup;
  category: string;
  /** Tema visual (fiesta, bodega o familia). Si falta, se deduce del grupo: ver eventTheme.ts. */
  theme?: EventThemeKey;
  /** Fecha (AAAA-MM-DD). Si dura varios días, es el primero. */
  date: string;
  /** Último día, para eventos que duran varios días. */
  endDate?: string;
  /** Hora de inicio (HH:MM). Vacía si el organizador no la publicó. */
  time: string;
  venue: string;
  neighborhood: string;
  address: string;
  /** "people" si el lineup no son artistas para escuchar en Spotify (p. ej. coros escolares). */
  lineupKind?: 'artists' | 'people';
  /** Se hace en varios lugares (p. ej. restaurantes adheridos): no hay un único punto en el mapa. */
  multiVenue?: boolean;
  image: ImageSourcePropType;
  imageUrl?: string;
  trendImage: ImageSourcePropType;
  description: string;
  lineup: string[];
  /** Entradas que se compran dentro de la app (demo). Vacío: la venta es del organizador (ticketUrl). */
  tiers: TicketTier[];
  /** Entrada libre y gratuita. */
  free?: boolean;
  price?: EventPrice;
  /** Venta oficial de entradas o canal del organizador para reservar. */
  ticketUrl?: string;
  /** Dónde se consiguen las entradas: "Ticketek", "Venti", "Instagram de Oye Bar"… */
  ticketLabel?: string;
  /** Publicación original del evento. */
  sourceUrl?: string;
};

// Arte propio por tipo de evento (sin fotos ni flyers de terceros). Cada evento puede tener además
// su flyer oficial en `imageUrl`, cargado desde la web de administración con permiso del organizador.
export const art = {
  escenario: require('../../assets/arte/musica-escenario.jpg'),
  club: require('../../assets/arte/musica-club.jpg'),
  coro: require('../../assets/arte/musica-coro.jpg'),
  excursion: require('../../assets/arte/excursion-ciudad.jpg'),
  vino: require('../../assets/arte/gastronomia-vino.jpg'),
  mesa: require('../../assets/arte/gastronomia-mesa.jpg'),
  taller: require('../../assets/arte/taller-creativo.jpg'),
};
/** Nombre de la ilustración en catalog.json, que no puede usar require(). */
export type ArtKey = keyof typeof art;

/** Fuente de los datos: agenda de inMendoza (https://inmendoza.com/agenda/), relevada el 03/12/2026. */
const source = (slug: string) => `https://inmendoza.com/evento/${slug}/`;

const walkingTour = {
  group: 'Excursiones',
  category: 'Visita guiada',
  time: '10:00',
  venue: 'Museo Casa de San Martín',
  neighborhood: 'Ciudad de Mendoza',
  address: 'Corrientes 343, Ciudad de Mendoza',
  image: art.excursion,
  trendImage: art.excursion,
  lineup: [],
  tiers: [],
  free: true,
  ticketUrl: source('free-walking-tour-sanmartiniano-2'),
  ticketLabel: 'inMendoza',
  sourceUrl: source('free-walking-tour-sanmartiniano-2'),
} satisfies Partial<EventItem>;

const elAtico = {
  group: 'Música',
  category: 'Electrónica',
  time: '23:59', // horario publicado en Venti
  venue: 'El Ático Club',
  neighborhood: 'Luján de Cuyo',
  address: 'Cerro Aconcagua, Luján de Cuyo',
  image: art.club,
  trendImage: art.club,
  tiers: [],
  ticketLabel: 'Venti',
} satisfies Partial<EventItem>;

/**
 * Fotos de stock de Unsplash (licencia Unsplash: uso comercial libre, sin atribución obligatoria).
 * Representan el tipo de evento, no a los artistas: para la foto real de un show, cargar el flyer
 * oficial del organizador. El arte de `image` queda como respaldo local.
 */
const unsplash = (photo: string) => `https://images.unsplash.com/photo-${photo}?fm=jpg&q=80&w=1080&fit=max`;

export const events: EventItem[] = [
  {
    id: 'semana-cocina-italiana',
    imageUrl: unsplash('1556761223-4c4282c73f77'),
    title: 'XI Semana de la Cocina Italiana',
    subtitle: '22 restaurantes de la Ciudad',
    group: 'Gastronomía',
    category: 'Cocina italiana',
    date: '2026-12-01',
    endDate: '2026-12-06',
    time: '',
    venue: 'Restaurantes adheridos',
    neighborhood: 'Ciudad de Mendoza',
    address: 'Ciudad de Mendoza',
    multiVenue: true,
    image: art.mesa,
    trendImage: art.mesa,
    description:
      'Durante una semana, 22 restaurantes de la Ciudad de Mendoza suman platos y menús de cocina italiana, con propuestas para todos los bolsillos.',
    lineup: [],
    tiers: [],
    price: { amount: 7000, from: true },
    ticketUrl: source('del-30-11-al-06-12-xi-semana-de-la-cocina-italiana'),
    ticketLabel: 'inMendoza',
    sourceUrl: source('del-30-11-al-06-12-xi-semana-de-la-cocina-italiana'),
  },
  {
    id: 'brindemos',
    imageUrl: unsplash('1510812431401-41d2bd2722f3'),
    title: 'Brindemos',
    subtitle: 'Visita guiada y brindis en la Sala del Vino',
    group: 'Gastronomía',
    category: 'Vino',
    date: '2026-12-02',
    endDate: '2026-12-18',
    time: '12:00',
    venue: 'Sala del Vino',
    neighborhood: 'Ciudad de Mendoza',
    address: '9 de Julio 500, Ciudad de Mendoza',
    image: art.vino,
    trendImage: art.vino,
    description:
      'Recorrido guiado de una hora por la Terraza Jardín Mirador Arq. Gerardo Andía que termina con un brindis en la Sala del Vino. De miércoles a viernes, hasta el 18 de diciembre. Para mayores de 18 años.',
    lineup: [],
    tiers: [],
    price: { amount: 6500, from: true, note: 'Mendocinos $6.500 · Nacionales $8.450 · Extranjeros $9.750' },
    ticketUrl: 'https://www.entradaweb.com.ar/evento/c36b2403/step/1',
    ticketLabel: 'Entradaweb',
    sourceUrl: source('brindemos'),
  },
  {
    ...walkingTour,
    id: 'walking-tour-sanmartiniano-03-12',
    imageUrl: unsplash('1679671519393-1914f745b830'),
    title: 'Free Walking Tour Sanmartiniano',
    subtitle: 'Circuito Distrito Fundacional',
    date: '2026-12-03',
    description:
      'Recorrido guiado y gratuito por los sitios más importantes ligados al General San Martín, parte del Pasaporte Sanmartiniano de la Ciudad. Salida desde el Museo Casa de San Martín.',
  },
  {
    id: 'pop-pez-de-montana',
    imageUrl: unsplash('1690742135975-f04123a1c471'),
    title: 'Pop Un Pez de Montaña x Auténtico',
    subtitle: 'Encuentro gastronómico en el Valle de Uco',
    group: 'Gastronomía',
    category: 'Gastronomía',
    date: '2026-12-03',
    time: '12:00',
    venue: 'Pez de Montaña',
    neighborhood: 'Tunuyán, Valle de Uco',
    address: 'San Martín y Aristóbulo del Valle, Tunuyán',
    image: art.mesa,
    trendImage: art.mesa,
    description: 'Dos marcas se juntan para una jornada gastronómica con varias opciones para probar en Tunuyán.',
    lineup: [],
    tiers: [],
    ticketUrl: 'https://www.instagram.com/pezdemontana_/',
    ticketLabel: 'Instagram de Pez de Montaña',
    sourceUrl: source('pop-un-pez-de-montana-x-autentico'),
  },
  {
    id: 'luciano-bertoldi-ramal',
    imageUrl: unsplash('1470225620780-dba8ba36b745'),
    title: 'Luciano Bertoldi en Ramal',
    subtitle: 'DJ set y happy hour',
    group: 'Música',
    category: 'DJ set',
    date: '2026-12-03',
    time: '19:00',
    venue: 'Ramal Club',
    neighborhood: 'Ciudad de Mendoza',
    address: 'Ciudad de Mendoza',
    image: art.club,
    trendImage: art.club,
    description: 'DJ set de Luciano Bertoldi en Ramal, con gastronomía y happy hour en tragos seleccionados hasta las 21.',
    lineup: ['Luciano Bertoldi'],
    tiers: [],
    ticketUrl: 'https://www.instagram.com/ramal_club/',
    ticketLabel: 'Instagram de Ramal',
    sourceUrl: source('luciano-bertoldi-en-ramal'),
  },
  {
    id: 'collage-vino',
    imageUrl: unsplash('1772183172772-23a4ece82235'),
    title: 'Collage & Vino',
    subtitle: 'Taller de vision board en El Rumano',
    group: 'Gastronomía',
    category: 'Taller',
    date: '2026-12-03',
    time: '19:30',
    venue: 'El Rumano Café',
    neighborhood: 'Ciudad de Mendoza',
    address: 'Arístides Villanueva 521, Ciudad de Mendoza',
    image: art.taller,
    trendImage: art.taller,
    description:
      'Taller de collage para armar tu vision board del año que viene con recortes, imágenes y palabras, con DJ en vivo. De 19:30 a 22. Cupos limitados.',
    lineup: [],
    tiers: [],
    price: { amount: 12000, note: 'Incluye materiales y una copa de vino' },
    ticketUrl: 'https://www.instagram.com/desen.chufate/',
    ticketLabel: 'Instagram de Desenchufate',
    sourceUrl: source('collage-vino'),
  },
  {
    id: 'puesta-coral',
    imageUrl: unsplash('1720186576697-24c1496a07e1'),
    title: 'Puesta coral',
    subtitle: 'UNCuyo y Escuelas Artísticas Vocacionales',
    group: 'Música',
    category: 'Coral',
    date: '2026-12-03',
    time: '21:00',
    venue: 'Sala Elina Alba',
    neighborhood: 'Ciudad de Mendoza',
    address: 'España y Gutiérrez, Ciudad de Mendoza',
    image: art.coro,
    trendImage: art.coro,
    description:
      'Arreglos del Taller de Versiones Corales de la Facultad de Artes y Diseño (UNCuyo) junto a cuatro coros de escuelas públicas, con piano, en homenaje a una obra emblemática del repertorio nacional.',
    lineupKind: 'people',
    lineup: [
      'Coro Camino del Inca (EAV 5-015)',
      'Coro Tribu Huenta (EAV 5-014)',
      'Ensamble Vocal Tupungato (EAV 5-018)',
      'Coro Ana María Caroli (EAV 5-029)',
    ],
    tiers: [],
    free: true,
    sourceUrl: source('puesta-coral-uncuyo-y-las-escuelas-artisticas-vocacionales'),
  },
  {
    id: 'doppel-gangs-oye-bar',
    imageUrl: unsplash('1603048588665-791ca8aea617'),
    title: 'Doppel Gangs',
    subtitle: 'Simón Saieg en Oye Bar',
    group: 'Música',
    category: 'Listening bar',
    date: '2026-12-03',
    time: '21:30',
    venue: 'Oye Bar',
    neighborhood: 'Chacras de Coria, Luján de Cuyo',
    address: 'Viamonte 5224, Chacras de Coria',
    image: art.club,
    trendImage: art.club,
    description:
      'El primer listening bar de Mendoza recibe a Simón Saieg con Doppel Gangs, su nuevo proyecto entre música, producción y arte.',
    lineup: ['Simón Saieg'],
    tiers: [],
    free: true,
    ticketUrl: 'https://www.instagram.com/oye.bar/',
    ticketLabel: 'Instagram de Oye Bar',
    sourceUrl: source('doppel-gangs-en-oye-bar'),
  },
  {
    id: 'abel-pintos-arena-maipu',
    imageUrl: unsplash('1470229722913-7c0e2dbbafd3'),
    title: 'Abel Pintos',
    subtitle: 'Buenaventura Tour 2026',
    group: 'Música',
    category: 'Concierto',
    date: '2026-12-03',
    time: '22:00',
    venue: 'Arena Maipú',
    neighborhood: 'Maipú',
    address: 'Maza y Emilio Civit, Maipú',
    image: art.escenario,
    trendImage: art.escenario,
    description:
      'Abel Pintos llega a Mendoza con el Buenaventura Tour 2026: un show nuevo, con canciones recientes y clásicos que hacía tiempo no tocaba en vivo.',
    lineup: ['Abel Pintos | https://open.spotify.com/artist/6HTUcOExehqydqa7C3usAa'],
    tiers: [],
    price: { amount: 50850, from: true },
    ticketUrl: 'https://www.ticketek.com.ar/abel-pintos/arena-maipu',
    ticketLabel: 'Ticketek',
    sourceUrl: source('abel-pintos-en-mendoza'),
  },
  {
    id: 'casa-matons-muchachito-vicente',
    imageUrl: unsplash('1574482211311-45a2169db57c'),
    title: 'Casa Matons + Muchachito Vicente',
    subtitle: 'Despedida del año en la Sexta Sección',
    group: 'Gastronomía',
    category: 'Gastronomía y música',
    date: '2026-12-06',
    time: '19:00',
    venue: 'Casa Matons',
    neighborhood: 'Sexta Sección, Ciudad de Mendoza',
    address: 'Cayetano Silva 2431, Ciudad de Mendoza',
    image: art.mesa,
    trendImage: art.mesa,
    description:
      'Último encuentro del año de muchachito Vicente en Mendoza: sanguchitos, barra de mocktails y cócteles con gaseosas naturales, cerámica de Micaela Santos y música en vivo.',
    lineup: ['muchachito Vicente', 'Micaela Santos', 'MOXOXOXOXO'],
    tiers: [],
    ticketUrl: source('casa-matons-muchachito-vicente'),
    ticketLabel: 'inMendoza',
    sourceUrl: source('casa-matons-muchachito-vicente'),
  },
  {
    ...walkingTour,
    id: 'walking-tour-sanmartiniano-10-12',
    imageUrl: unsplash('1765850257842-fcf66573c543'),
    title: 'Free Walking Tour Sanmartiniano',
    subtitle: 'Circuito Ciudad Nueva',
    date: '2026-12-10',
    description:
      'Recorrido guiado y gratuito por los sitios sanmartinianos de la Ciudad Nueva, parte del Pasaporte Sanmartiniano. El tour es gratis; la entrada a los museos Pasado Cuyano e Histórico General San Martín se paga aparte.',
  },
  {
    ...elAtico,
    id: 'ale-castro-el-atico',
    imageUrl: unsplash('1578736641330-3155e606cd40'),
    title: 'Ale Castro',
    subtitle: 'Noche electrónica en El Ático',
    date: '2026-12-12',
    description: 'Ale Castro se presenta en El Ático Club con un set enérgico y cerca de la pista, pensado para bailar toda la noche.',
    lineup: ['Ale Castro'],
    price: { amount: 30000, from: true, note: 'Mayores de 21 años' },
    ticketUrl: 'https://venti.live/evento/ale-castro',
    sourceUrl: source('el-atico-2'),
  },
  {
    ...walkingTour,
    id: 'walking-tour-sanmartiniano-17-12',
    imageUrl: unsplash('1765850258637-74ea43d9ee28'),
    title: 'Free Walking Tour Sanmartiniano',
    subtitle: 'Circuito Distrito Fundacional',
    date: '2026-12-17',
    description:
      'Recorrido guiado y gratuito por los sitios más importantes ligados al General San Martín, parte del Pasaporte Sanmartiniano de la Ciudad. Salida desde el Museo Casa de San Martín.',
  },
  {
    ...elAtico,
    id: 'juan-elvadin-el-atico',
    imageUrl: unsplash('1571266028243-d220c6a7edbf'),
    title: 'Juan Elvadin',
    subtitle: 'Noche electrónica en El Ático',
    date: '2026-12-18',
    description: 'Juan Elvadin trae a El Ático un set de música electrónica para una noche de baile.',
    lineup: ['Juan Elvadin'],
    price: { amount: 30000, from: true, note: 'Mayores de 21 años' },
    ticketUrl: 'https://venti.live/evento/juan-elvadin',
    sourceUrl: source('el-atico-3'),
  },
  {
    ...elAtico,
    id: 'victor-ruiz-el-atico',
    imageUrl: unsplash('1540039155733-5bb30b53aa14'),
    title: 'Victor Ruiz',
    subtitle: 'Navidad en El Ático',
    date: '2026-12-24',
    description: 'Una Navidad para bailar en comunidad en El Ático Club, con Victor Ruiz y Tao Andra.',
    lineup: ['Victor Ruiz | https://open.spotify.com/artist/0xgdNNa5mIbnJKp8AG8S4z', 'Tao Andra | https://open.spotify.com/artist/1zcGW4JIJJPbA8SdYwNLLC'],
    price: { amount: 15000, from: true },
    ticketUrl: 'https://venti.live/evento/club-atico',
    sourceUrl: source('navidad-el-atico'),
  },
];

const EXCURSION_WORDS = /excursi|tour|trekking|cabalgata|rafting|aventura|paseo|caminata|monta|visita guiada/;
const SHOW_WORDS = /espect|teatro|stand.?up|humor|circo|danza|ballet|magia|show|comedia|obra|musical/;
const FOOD_WORDS = /gastronom|cocina|vino|bodega|degustaci|cena|almuerzo|brunch|cerveza|feria|taller/;

const GROUP_KEYS = {
  Música: 'groupMusic',
  Excursiones: 'groupTrips',
  Espectáculos: 'groupShows',
  Gastronomía: 'groupFood',
} as const;

/** Nombre del grupo en el idioma activo (el dato queda en español). */
export const groupLabel = (group: EventGroup) => t(GROUP_KEYS[group]);

/** Grupo del evento: el cargado o, si no tiene, uno deducido de la categoría. */
export function eventGroup(event: Pick<EventItem, 'group' | 'category'>): EventGroup {
  if (event.group && (EVENT_GROUPS as readonly string[]).includes(event.group)) return event.group;
  const category = event.category.toLocaleLowerCase('es-AR');
  if (FOOD_WORDS.test(category)) return 'Gastronomía';
  if (EXCURSION_WORDS.test(category)) return 'Excursiones';
  if (SHOW_WORDS.test(category)) return 'Espectáculos';
  return 'Música';
}

const parseIsoDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  const valid =
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day;
  return valid ? parsed : null;
};

// Fechas y precios en el idioma activo (es-AR, en-US, pt-BR o fr-FR).
export const formatEventDate = (date: string) => {
  const parsed = parseIsoDate(date);
  if (!parsed) return date;
  return new Intl.DateTimeFormat(currentLocale(), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(parsed);
};

/** Fecha para mostrar: "jue, 3 dic" o, si dura varios días, "2 al 18 dic" (según el idioma). */
export const formatEventDates = (event: Pick<EventItem, 'date' | 'endDate'>) => {
  if (!event.endDate || event.endDate === event.date) return formatEventDate(event.date);
  const start = parseIsoDate(event.date);
  const end = parseIsoDate(event.endDate);
  if (!start || !end) return `${event.date} – ${event.endDate}`;
  const month = (d: Date) => new Intl.DateTimeFormat(currentLocale(), { month: 'short' }).format(d).replace('.', '');
  return start.getMonth() === end.getMonth()
    ? t('dateRangeSameMonth', { d1: start.getDate(), d2: end.getDate(), m: month(end) })
    : t('dateRangeTwoMonths', { d1: start.getDate(), m1: month(start), d2: end.getDate(), m2: month(end) });
};

/** Fecha y hora juntas: "jue, 3 dic · 21:30" (sin hora si el organizador no la publicó). */
export const formatEventWhen = (event: Pick<EventItem, 'date' | 'endDate' | 'time'>) =>
  event.time ? `${formatEventDates(event)} · ${event.time}` : formatEventDates(event);

/** El evento todavía no terminó (incluye los de hoy). */
export const isUpcoming = (event: Pick<EventItem, 'date' | 'endDate'>, today: string) =>
  (event.endDate ?? event.date) >= today;

/** El evento ocurre en algún día del rango [from, to] (fechas AAAA-MM-DD). */
export const overlapsDates = (event: Pick<EventItem, 'date' | 'endDate'>, from: string, to: string) =>
  event.date <= to && (event.endDate ?? event.date) >= from;

/** Arte local del evento: se muestra mientras carga la foto o si no hay conexión. */
export const localImage = (event: Pick<EventItem, 'image'>): number | undefined =>
  typeof event.image === 'number' ? event.image : undefined;

/**
 * Imagen del evento, en este orden: flyer de assets/flyers/ (con el id del evento como nombre),
 * foto de `imageUrl` y, si no hay ninguna, el arte de la categoría.
 */
export const eventImageSource = (event: Pick<EventItem, 'id' | 'image' | 'imageUrl'>): ImageSourcePropType =>
  flyers[event.id] ?? (event.imageUrl ? { uri: event.imageUrl } : event.image);

/** Precio en pesos. En español "$ 12.000"; en otros idiomas con el código ("ARS 12,000"), para turistas. */
export const formatPrice = (amount: number) =>
  new Intl.NumberFormat(currentLocale(), {
    style: 'currency',
    currency: 'ARS',
    currencyDisplay: currentLanguage() === 'es' ? 'symbol' : 'code',
    maximumFractionDigits: 0,
  }).format(amount);

const shortPrice = (amount: number) =>
  currentLanguage() === 'es'
    ? `$${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(amount)}`
    : formatPrice(amount);

/** El link lleva al Instagram del organizador: sirve para consultar, no es una boletería. */
export const isInquiryOnly = (event: EventItem) => /^https:\/\/(www\.)?instagram\.com\//i.test(event.ticketUrl ?? '');

/**
 * Precio para tarjetas: "Entrada libre", "$12.000", "Desde $7.000" o, si el organizador no publicó
 * el precio, null (la app no inventa precios).
 */
export function priceLabel(event: Pick<EventItem, 'free' | 'price' | 'tiers'>): string | null {
  if (event.free) return t('freeEntry');
  if (event.tiers.length) {
    const min = Math.min(...event.tiers.map((tier) => tier.price));
    return event.tiers.length > 1 ? t('fromPrice', { price: shortPrice(min) }) : shortPrice(min);
  }
  if (event.price) {
    const amount = shortPrice(event.price.amount);
    return event.price.from ? t('fromPrice', { price: amount }) : amount;
  }
  return null;
}

export const serviceFee = (subtotal: number) => Math.round(subtotal * 0.08);
