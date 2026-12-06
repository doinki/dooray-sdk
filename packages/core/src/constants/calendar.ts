import type { CalendarEventBody, CalendarEventDeleteBody } from '@dooray-sdk/client/calendar';

export type CalendarEventDeleteType = NonNullable<CalendarEventDeleteBody['deleteType']>;

export const CALENDAR_EVENT_DELETE_TYPES = [
  'this',
  'wholeFromThis',
  'whole',
] as const satisfies readonly CalendarEventDeleteType[];

export const DEFAULT_CALENDAR_EVENT_DELETE_TYPE = 'this' satisfies CalendarEventDeleteType;

export const CALENDAR_EVENT_BODY_MIME_TYPE = 'text/html' satisfies CalendarEventBody['mimeType'];
