/**
 * Filtro de eventos por fecha (hora local del teléfono). Las fechas de los eventos son "AAAA-MM-DD".
 *  - Hoy / Mañana: ese día.
 *  - Este finde: de viernes a domingo de esta semana (si ya es fin de semana, desde hoy).
 *  - Esta semana: de hoy al domingo.
 *  - Un día puntual elegido en el calendario.
 */
import { currentLocale, t } from '../i18n';

export type DatePreset = 'any' | 'today' | 'tomorrow' | 'weekend' | 'week';

export type DateFilter = { kind: 'preset'; preset: DatePreset } | { kind: 'day'; date: string };

/** Atajos de fecha, con su texto en el idioma activo (llamar al dibujar, no al cargar el módulo). */
export const datePresets = (): { preset: DatePreset; label: string }[] => [
  { preset: 'any', label: t('dateAny') },
  { preset: 'today', label: t('dateToday') },
  { preset: 'tomorrow', label: t('dateTomorrow') },
  { preset: 'weekend', label: t('dateWeekend') },
  { preset: 'week', label: t('dateWeek') },
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Date local → "AAAA-MM-DD". */
export const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** "AAAA-MM-DD" → Date local (mediodía, para no saltar de día por cambios de horario). */
export const fromIsoDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

/** Rango [desde, hasta] (inclusive) de un filtro, o null si no filtra por fecha. */
export function dateRange(filter: DateFilter, now = new Date()): [string, string] | null {
  if (filter.kind === 'day') return [filter.date, filter.date];
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const dow = today.getDay(); // 0 = domingo … 6 = sábado
  const toSunday = (7 - dow) % 7;
  switch (filter.preset) {
    case 'any':
      return null;
    case 'today':
      return [toIsoDate(today), toIsoDate(today)];
    case 'tomorrow': {
      const tomorrow = addDays(today, 1);
      return [toIsoDate(tomorrow), toIsoDate(tomorrow)];
    }
    case 'weekend': {
      const friday = dow === 0 || dow >= 5 ? today : addDays(today, 5 - dow);
      return [toIsoDate(friday), toIsoDate(addDays(today, toSunday))];
    }
    case 'week':
      return [toIsoDate(today), toIsoDate(addDays(today, toSunday))];
  }
}

export const matchesDate = (eventDate: string, range: [string, string] | null) =>
  !range || (eventDate >= range[0] && eventDate <= range[1]);

/** "sáb 19 dic" */
export const shortDayLabel = (iso: string) =>
  new Intl.DateTimeFormat(currentLocale(), { weekday: 'short', day: 'numeric', month: 'short' })
    .format(fromIsoDate(iso))
    .replace(/,/g, '')
    .replace(/\./g, '');
