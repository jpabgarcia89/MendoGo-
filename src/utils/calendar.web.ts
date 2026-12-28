import type { EventItem } from '../data/events';
import { calendarSpan } from './calendarSpan';

export async function addEventToCalendar(event: EventItem) {
  const { startDate, endDate, allDay } = calendarSpan(event);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MendoGo//Calendar//ES',
    'BEGIN:VEVENT',
    `UID:${event.id}@mendogo.app`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    allDay ? `DTSTART;VALUE=DATE:${toIcsDay(startDate)}` : `DTSTART:${toIcsDate(startDate)}`,
    allDay ? `DTEND;VALUE=DATE:${toIcsDay(endDate)}` : `DTEND:${toIcsDate(endDate)}`,
    `SUMMARY:${escapeIcs(`${event.title} — ${event.subtitle}`)}`,
    `LOCATION:${escapeIcs(event.address)}`,
    `DESCRIPTION:${escapeIcs(event.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const file = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mendogo-${event.id}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toIcsDay(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

function toIcsDate(date: Date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, '');
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}
