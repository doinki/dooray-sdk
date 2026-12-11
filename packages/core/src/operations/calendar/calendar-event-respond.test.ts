import type { DoorayApi } from '@dooray-sdk/client';
import { RestResponseError } from '@dooray-sdk/client/lib';

import { DoorayError } from '../../errors/surface';
import { runCalendarEventRespond } from './calendar-event-respond';

const header = { isSuccessful: true, resultCode: 0, resultMessage: '' };

function restError(status: number, resultMessage: string) {
  return new RestResponseError(
    new Request('https://api.dooray.com/calendar/v1/calendars/1/events/2/set-status', { method: 'POST' }),
    new Response(null, { status }),
    { header: { isSuccessful: false, resultCode: -status, resultMessage } },
  );
}

function fakeApi(
  setStatus = vi.fn<DoorayApi['calendarEvent']['setStatus']>().mockResolvedValue({ header, result: null }),
) {
  const api = { calendarEvent: { setStatus } } as unknown as DoorayApi;

  return { api, setStatus };
}

test('sends the status and returns the event id with it', async () => {
  const { api, setStatus } = fakeApi();

  await expect(
    runCalendarEventRespond({ api, args: { calendarId: '1', id: '2', status: 'tentative' } }),
  ).resolves.toStrictEqual({ data: { id: '2', status: 'tentative' } });
  expect(setStatus).toHaveBeenCalledExactlyOnceWith({
    body: { status: 'tentative' },
    path: { calendarId: '1', eventId: '2' },
  });
});

test('explains that only attendees can respond when the API answers 403 for a non-attendee', async () => {
  const { api } = fakeApi(
    vi.fn<DoorayApi['calendarEvent']['setStatus']>().mockRejectedValue(restError(403, 'POLICY_FORBIDDEN_ERROR')),
  );

  const error = await runCalendarEventRespond({ api, args: { calendarId: '1', id: '2', status: 'accepted' } }).catch(
    (error_: unknown) => error_,
  );

  expect(error).toBeInstanceOf(DoorayError);
  expect(error).toMatchObject({
    code: 'validation',
    hint: expect.stringContaining('calendar_event_view to check `users.to` or `users.cc`'),
    message: 'Only an attendee or CC member can respond to this event - POLICY_FORBIDDEN_ERROR.',
  });
});

test('passes other 403 errors through unchanged', async () => {
  const original = restError(403, 'AUTH_FORBIDDEN_ACL_SERVICE_ERROR');
  const { api } = fakeApi(vi.fn<DoorayApi['calendarEvent']['setStatus']>().mockRejectedValue(original));

  await expect(runCalendarEventRespond({ api, args: { calendarId: '1', id: '2', status: 'accepted' } })).rejects.toBe(
    original,
  );
});

test('passes other API errors through unchanged', async () => {
  const original = restError(400, 'Bad Request');
  const { api } = fakeApi(vi.fn<DoorayApi['calendarEvent']['setStatus']>().mockRejectedValue(original));

  await expect(runCalendarEventRespond({ api, args: { calendarId: '1', id: '2', status: 'declined' } })).rejects.toBe(
    original,
  );
});
