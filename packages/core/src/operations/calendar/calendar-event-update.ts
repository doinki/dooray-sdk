import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEvent, CalendarEventUpdateBody, CalendarEventUser } from '@dooray-sdk/client/calendar';

import { CALENDAR_EVENT_BODY_MIME_TYPE } from '../../constants/calendar';
import { DoorayError } from '../../errors/surface';
import { buildCalendarEventUsers } from '../../utils/build-calendar-event-users';
import { assertEventTime } from './assert-event-time';

export interface CalendarEventUpdateArgs {
  attendees?: string[];
  body?: string;
  calendarId: string;
  cc?: string[];
  endDate?: string;
  id: string;
  location?: string;
  sendMail?: boolean;
  startDate?: string;
  title?: string;
  wholeDayFlag?: boolean;
}

interface CalendarEventUpdateContext {
  api: DoorayApi;
  args: CalendarEventUpdateArgs;
}

export async function runCalendarEventUpdate({ api, args }: CalendarEventUpdateContext) {
  const path = { calendarId: args.calendarId, eventId: args.id };
  const { result: current } = await api.calendarEvent.get({ path });

  // The API reports success for an edit through an invitee's copy but changes nothing.
  if (current.me?.userType === 'to' || current.me?.userType === 'cc') {
    throw new DoorayError({
      code: 'validation',
      hint: "Call calendar_event_list without `calendarIds`, find the item with this event's ID whose `me.userType` is `from`, and retry with that item's `calendar.id` as `ref`. If no item has it, another member organized the event.",
      message: "Cannot edit an event through an invitee's copy.",
    });
  }

  const body: CalendarEventUpdateBody = {
    ...buildTime(args, current),
    ...(await buildUsers(api, args, current)),
  };

  if (args.title !== undefined) {
    body.subject = args.title;
  }
  if (args.location !== undefined) {
    body.location = args.location;
  }
  if (args.body !== undefined) {
    body.body = { content: args.body, mimeType: CALENDAR_EVENT_BODY_MIME_TYPE };
  }
  if (args.sendMail !== undefined) {
    body.sendMail = args.sendMail;
  }

  await api.calendarEvent.update({ body, path });

  return { data: { id: args.id } };
}

function buildTime(
  args: CalendarEventUpdateArgs,
  current: CalendarEvent,
): Pick<CalendarEventUpdateBody, 'endedAt' | 'startedAt' | 'wholeDayFlag'> {
  if (args.startDate === undefined && args.endDate === undefined && args.wholeDayFlag === undefined) {
    return {};
  }

  if (current.recurrenceType !== 'none') {
    throw new DoorayError({
      code: 'validation',
      hint: 'Omit `startDate`, `endDate`, and `wholeDayFlag`. The API does not apply a time change to a recurring event correctly.',
      message: 'Cannot change the time of a recurring event.',
    });
  }

  const wholeDayFlag = args.wholeDayFlag ?? current.wholeDayFlag ?? false;

  if (
    wholeDayFlag !== (current.wholeDayFlag ?? false) &&
    (args.startDate === undefined || args.endDate === undefined)
  ) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass `startDate` and `endDate` with timezone offsets: dates for an all-day event, or date-times for a timed event.',
      message: 'Changing `wholeDayFlag` requires `startDate` and `endDate`.',
    });
  }

  const startedAt = args.startDate ?? current.startedAt;
  const endedAt = args.endDate ?? current.endedAt;

  if (startedAt == null || endedAt == null) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass both `startDate` and `endDate`.',
      message: 'The event has no start or end to keep.',
    });
  }

  assertEventTime(startedAt, endedAt, wholeDayFlag);

  // The API ignores a lone time field and resets wholeDayFlag to false when it is left out, so all three go together.
  return { endedAt, startedAt, wholeDayFlag };
}

async function buildUsers(
  api: DoorayApi,
  args: CalendarEventUpdateArgs,
  current: CalendarEvent,
): Promise<Pick<CalendarEventUpdateBody, 'users'>> {
  if (args.attendees === undefined && args.cc === undefined) {
    return {};
  }

  const given = await buildCalendarEventUsers(api, args);

  // The API replaces `users` as a whole, so the list the caller left out is resent as is.
  return { users: { cc: given.cc ?? keepUsers(current.users?.cc), to: given.to ?? keepUsers(current.users?.to) } };
}

function keepUsers(users: NonNullable<CalendarEvent['users']>['to'] = []): CalendarEventUser[] {
  return users.map((user) => {
    if (user.type === 'emailUser') {
      return { emailUser: { emailAddress: user.emailUser.emailAddress, name: user.emailUser.name }, type: 'emailUser' };
    }

    return { member: { organizationMemberId: user.member.organizationMemberId }, type: 'member' };
  });
}
