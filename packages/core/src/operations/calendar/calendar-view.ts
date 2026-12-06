import type { DoorayApi } from '@dooray-sdk/client';

export interface CalendarViewArgs {
  calendarId: string;
}

interface CalendarViewContext {
  api: DoorayApi;
  args: CalendarViewArgs;
}

export async function runCalendarView({ api, args }: CalendarViewContext) {
  const { result } = await api.calendar.get({ path: { calendarId: args.calendarId } });

  return { data: result };
}
