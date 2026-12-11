import type { DoorayApi } from '@dooray-sdk/client';
import { isRestResponseError } from '@dooray-sdk/client/lib';

import type { CalendarEventResponseStatus } from '../../constants/calendar';
import { DoorayError } from '../../errors/surface';

export interface CalendarEventRespondArgs {
  calendarId: string;
  id: string;
  status: CalendarEventResponseStatus;
}

const NOT_ATTENDEE_MESSAGE = 'POLICY_FORBIDDEN_ERROR';

interface CalendarEventRespondContext {
  api: DoorayApi;
  args: CalendarEventRespondArgs;
}

export async function runCalendarEventRespond({ api, args }: CalendarEventRespondContext) {
  try {
    await api.calendarEvent.setStatus({
      body: { status: args.status },
      path: { calendarId: args.calendarId, eventId: args.id },
    });
  } catch (error) {
    // The API answers 403 with this message when the member responding is not among the event's attendees. Other 403s,
    // such as an access-control denial, keep their usual handling.
    if (
      isRestResponseError(error) &&
      error.response.status === 403 &&
      error.data.header.resultMessage === NOT_ATTENDEE_MESSAGE
    ) {
      throw new DoorayError({
        code: 'validation',
        hint: 'Use calendar_event_view to check `users.to` or `users.cc` for the member responding. For a delegate, check the calendar owner. The organizer can respond only if also invited.',
        message: `Only an attendee or CC member can respond to this event - ${NOT_ATTENDEE_MESSAGE}.`,
      });
    }

    throw error;
  }

  return { data: { id: args.id, status: args.status } };
}
