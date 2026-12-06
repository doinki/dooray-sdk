import type { DoorayApi } from '@dooray-sdk/client';

export interface CalendarEventViewArgs {
  calendarId: string;
  id: string;
}

interface CalendarEventViewContext {
  api: DoorayApi;
  args: CalendarEventViewArgs;
}

export async function runCalendarEventView({ api, args }: CalendarEventViewContext) {
  const { result } = await api.calendarEvent.get({ path: { calendarId: args.calendarId, eventId: args.id } });

  return { data: result };
}
