import type {
  CalendarEventBody,
  CalendarEventDeleteBody,
  CalendarEventSetStatusBody,
} from '@dooray-sdk/client/calendar';

export type CalendarEventDeleteType = NonNullable<CalendarEventDeleteBody['deleteType']>;

export const CALENDAR_EVENT_DELETE_TYPES = [
  'this',
  'wholeFromThis',
  'whole',
] as const satisfies readonly CalendarEventDeleteType[];

export const DEFAULT_CALENDAR_EVENT_DELETE_TYPE = 'this' satisfies CalendarEventDeleteType;

export const CALENDAR_EVENT_BODY_MIME_TYPE = 'text/html' satisfies CalendarEventBody['mimeType'];

export type CalendarEventResponseStatus = CalendarEventSetStatusBody['status'];

export const CALENDAR_EVENT_RESPONSE_STATUSES = [
  'accepted',
  'tentative',
  'declined',
] as const satisfies readonly CalendarEventResponseStatus[];
