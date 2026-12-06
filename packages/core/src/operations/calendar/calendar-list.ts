import type { DoorayApi } from '@dooray-sdk/client';

export interface CalendarListArgs {
  page?: number;
  size?: number;
}

interface CalendarListContext {
  api: DoorayApi;
  args: CalendarListArgs;
}

export async function runCalendarList({ api, args }: CalendarListContext) {
  const { paging, result } = await api.calendar.list({ params: { page: args.page, size: args.size } });

  return { data: result, paging };
}
