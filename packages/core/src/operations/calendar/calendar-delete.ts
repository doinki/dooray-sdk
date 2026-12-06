import type { DoorayApi } from '@dooray-sdk/client';

export interface CalendarDeleteArgs {
  calendarId: string;
}

interface CalendarDeleteContext {
  api: DoorayApi;
  args: CalendarDeleteArgs;
}

export async function runCalendarDelete({ api, args }: CalendarDeleteContext) {
  await api.calendar.delete({ path: { calendarId: args.calendarId } });

  return { data: { id: args.calendarId } };
}
