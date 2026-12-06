import type { DoorayApi } from '@dooray-sdk/client';

export interface CalendarEventListArgs {
  calendarIds?: string[];
  timeMax: string;
  timeMin: string;
}

interface CalendarEventListContext {
  api: DoorayApi;
  args: CalendarEventListArgs;
}

export async function runCalendarEventList({ api, args }: CalendarEventListContext) {
  const { result } = await api.calendarEvent.list({
    params: { calendars: args.calendarIds, timeMax: args.timeMax, timeMin: args.timeMin },
  });

  return { data: result };
}
