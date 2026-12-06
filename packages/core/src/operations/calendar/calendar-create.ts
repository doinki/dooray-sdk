import type { DoorayApi } from '@dooray-sdk/client';

export interface CalendarCreateArgs {
  name: string;
}

interface CalendarCreateContext {
  api: DoorayApi;
  args: CalendarCreateArgs;
}

export async function runCalendarCreate({ api, args }: CalendarCreateContext) {
  const { result } = await api.calendar.create({ body: { name: args.name, type: 'private' } });

  return { data: result };
}
