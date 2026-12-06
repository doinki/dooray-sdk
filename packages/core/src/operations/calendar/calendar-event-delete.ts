import type { DoorayApi } from '@dooray-sdk/client';

import type { CalendarEventDeleteType } from '../../constants/calendar';
import { DEFAULT_CALENDAR_EVENT_DELETE_TYPE } from '../../constants/calendar';

export interface CalendarEventDeleteArgs {
  calendarId: string;
  deleteType?: CalendarEventDeleteType;
  id: string;
}

interface CalendarEventDeleteContext {
  api: DoorayApi;
  args: CalendarEventDeleteArgs;
}

export async function runCalendarEventDelete({ api, args }: CalendarEventDeleteContext) {
  await api.calendarEvent.delete({
    // The API deletes the whole series when `deleteType` is omitted, even for an occurrence id.
    body: { deleteType: args.deleteType ?? DEFAULT_CALENDAR_EVENT_DELETE_TYPE },
    path: { calendarId: args.calendarId, eventId: args.id },
  });

  return { data: { id: args.id } };
}
