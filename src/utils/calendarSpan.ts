import type { EventItem } from '../data/events';
import { t } from '../i18n';

/**
 * Inicio y fin para el calendario del teléfono. Con hora conocida: 3 horas desde el inicio.
 * Sin hora publicada, o si dura varios días: evento de "todo el día" que cubre todos sus días.
 */
export function calendarSpan(event: Pick<EventItem, 'date' | 'endDate' | 'time'>) {
  const [year, month, day] = event.date.split('-').map(Number);
  if (!year || !month || !day) throw new Error(t('invalidDate'));
  const multiDay = Boolean(event.endDate && event.endDate !== event.date);
  if (!event.time || multiDay) {
    const [endYear, endMonth, endDay] = (event.endDate ?? event.date).split('-').map(Number);
    return {
      startDate: new Date(year, month - 1, day),
      endDate: new Date(endYear, endMonth - 1, endDay + 1),
      allDay: true,
    };
  }
  const startDate = new Date(`${event.date}T${event.time}:00`);
  if (Number.isNaN(startDate.getTime())) throw new Error(t('invalidDateTime'));
  return { startDate, endDate: new Date(startDate.getTime() + 3 * 60 * 60 * 1000), allDay: false };
}
