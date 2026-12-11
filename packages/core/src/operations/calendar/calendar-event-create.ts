import type { DoorayApi } from '@dooray-sdk/client';

import { CALENDAR_EVENT_BODY_MIME_TYPE } from '../../constants/calendar';
import { buildCalendarEventUsers } from '../../utils/build-calendar-event-users';
import { assertEventTime } from './assert-event-time';

export interface CalendarEventCreateArgs {
  attendees?: string[];
  body?: string;
  calendarId: string;
  cc?: string[];
  endDate: string;
  location?: string;
  sendMail?: boolean;
  startDate: string;
  title: string;
  wholeDayFlag?: boolean;
}

interface CalendarEventCreateContext {
  api: DoorayApi;
  args: CalendarEventCreateArgs;
}

export async function runCalendarEventCreate({ api, args }: CalendarEventCreateContext) {
  assertEventTime(args.startDate, args.endDate, args.wholeDayFlag ?? false);

  const users = await buildCalendarEventUsers(api, args);

  const { result } = await api.calendarEvent.create({
    body: {
      body: { content: args.body ?? '', mimeType: CALENDAR_EVENT_BODY_MIME_TYPE },
      endedAt: args.endDate,
      location: args.location,
      sendMail: args.sendMail,
      startedAt: args.startDate,
      subject: args.title,
      users,
      wholeDayFlag: args.wholeDayFlag,
    },
    path: { calendarId: args.calendarId },
  });

  return { data: { id: result.id } };
}
