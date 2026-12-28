import * as Calendar from 'expo-calendar/legacy';
import type { EventItem } from '../data/events';
import { t } from '../i18n';
import { calendarSpan } from './calendarSpan';

export async function addEventToCalendar(event: EventItem) {
  const permission = await Calendar.requestCalendarPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error(t('calendarDenied'));
  }

  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const calendar = calendars
    .filter((item) => item.allowsModifications)
    .sort((a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary)))[0];

  if (!calendar) {
    throw new Error(t('calendarNotFound'));
  }

  const { startDate, endDate, allDay } = calendarSpan(event);
  await Calendar.createEventAsync(calendar.id, {
    title: `${event.title} — ${event.subtitle}`,
    startDate,
    endDate,
    allDay,
    location: event.address,
    notes: event.description,
  });
}
