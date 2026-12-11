import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEvent } from '@dooray-sdk/client/calendar';

import type { CalendarEventUpdateArgs } from './calendar-event-update';
import { runCalendarEventUpdate } from './calendar-event-update';

const target = { calendarId: '1', id: '2' };

const timedEvent = {
  endedAt: '2026-12-10T11:00:00+09:00',
  recurrenceType: 'none',
  startedAt: '2026-12-10T10:00:00+09:00',
  users: {
    cc: [
      { emailUser: { emailAddress: 'guest@example.com', name: 'Guest' }, status: 'not_confirmed', type: 'emailUser' },
    ],
    to: [
      {
        member: { emailAddress: 'kim@example.com', name: 'Kim', organizationMemberId: '100' },
        status: 'accepted',
        type: 'member',
      },
    ],
  },
  wholeDayFlag: false,
} satisfies Partial<CalendarEvent>;

const wholeDayEvent = {
  ...timedEvent,
  endedAt: '2026-12-11+09:00',
  startedAt: '2026-12-10+09:00',
  wholeDayFlag: true,
} satisfies Partial<CalendarEvent>;

function meAs(userType: NonNullable<CalendarEvent['me']>['userType']): CalendarEvent['me'] {
  return {
    member: { emailAddress: '', name: '', organizationMemberId: '200' },
    status: 'accepted',
    type: 'member',
    userType,
  };
}

function fakeApi(current: Partial<CalendarEvent>) {
  const update = vi.fn<DoorayApi['calendarEvent']['update']>();
  const api = {
    calendarEvent: { get: () => Promise.resolve({ result: current }), update },
    member: { getMe: () => Promise.resolve({ result: { id: '200' } }) },
  } as unknown as DoorayApi;

  return { api, update };
}

async function updateBody(current: Partial<CalendarEvent>, changes: Partial<CalendarEventUpdateArgs>) {
  const { api, update } = fakeApi(current);

  await runCalendarEventUpdate({ api, args: { ...target, ...changes } });

  return update.mock.calls[0]?.[0].body;
}

test('sends only the subject when only the title changes', async () => {
  await expect(updateBody(timedEvent, { title: 'Renamed' })).resolves.toStrictEqual({ subject: 'Renamed' });
});

test('fills the other time fields from the current event when only endDate changes', async () => {
  await expect(updateBody(timedEvent, { endDate: '2026-12-10T12:00:00+09:00' })).resolves.toStrictEqual({
    endedAt: '2026-12-10T12:00:00+09:00',
    startedAt: '2026-12-10T10:00:00+09:00',
    wholeDayFlag: false,
  });
});

test('keeps a whole-day event whole-day when only endDate changes', async () => {
  await expect(updateBody(wholeDayEvent, { endDate: '2026-12-12+09:00' })).resolves.toStrictEqual({
    endedAt: '2026-12-12+09:00',
    startedAt: '2026-12-10+09:00',
    wholeDayFlag: true,
  });
});

test('turns a timed event whole-day when both dates come with wholeDayFlag', async () => {
  await expect(
    updateBody(timedEvent, { endDate: '2026-12-11+09:00', startDate: '2026-12-10+09:00', wholeDayFlag: true }),
  ).resolves.toStrictEqual({ endedAt: '2026-12-11+09:00', startedAt: '2026-12-10+09:00', wholeDayFlag: true });
});

test('sends sendMail only when it is given', async () => {
  await expect(updateBody(timedEvent, { sendMail: false, title: 'Renamed' })).resolves.toStrictEqual({
    sendMail: false,
    subject: 'Renamed',
  });
  await expect(updateBody(timedEvent, { title: 'Renamed' })).resolves.not.toHaveProperty('sendMail');
});

test('sends a new body as HTML', async () => {
  await expect(updateBody(timedEvent, { body: '<p>Agenda</p>' })).resolves.toStrictEqual({
    body: { content: '<p>Agenda</p>', mimeType: 'text/html' },
  });
});

test('resends the current cc list, email users included, when only attendees change', async () => {
  await expect(updateBody(timedEvent, { attendees: ['@me', '300'] })).resolves.toStrictEqual({
    users: {
      cc: [{ emailUser: { emailAddress: 'guest@example.com', name: 'Guest' }, type: 'emailUser' }],
      to: [
        { member: { organizationMemberId: '200' }, type: 'member' },
        { member: { organizationMemberId: '300' }, type: 'member' },
      ],
    },
  });
});

test('clears the cc list on an empty array and resends the current attendees', async () => {
  await expect(updateBody(timedEvent, { cc: [] })).resolves.toStrictEqual({
    users: { cc: [], to: [{ member: { organizationMemberId: '100' }, type: 'member' }] },
  });
});

test('sends a title change on a recurring event', async () => {
  await expect(
    updateBody({ ...timedEvent, recurrenceType: 'unmodified' }, { title: 'Renamed' }),
  ).resolves.toStrictEqual({ subject: 'Renamed' });
});

test('rejects a time change on a recurring event without updating it', async () => {
  const { api, update } = fakeApi({ ...timedEvent, recurrenceType: 'unmodified' });

  await expect(
    runCalendarEventUpdate({ api, args: { ...target, startDate: '2026-12-10T09:00:00+09:00' } }),
  ).rejects.toThrow('Cannot change the time of a recurring event.');
  expect(update).not.toHaveBeenCalled();
});

test('rejects a wholeDayFlag change that comes with only one of the two dates', async () => {
  await expect(updateBody(timedEvent, { startDate: '2026-12-10+09:00', wholeDayFlag: true })).rejects.toThrow(
    'Changing `wholeDayFlag` requires `startDate` and `endDate`.',
  );
});

test('rejects a lone endDate without updating when the event has no start to keep', async () => {
  const { api, update } = fakeApi({ ...timedEvent, startedAt: null });

  await expect(
    runCalendarEventUpdate({ api, args: { ...target, endDate: '2026-12-10T12:00:00+09:00' } }),
  ).rejects.toThrow('The event has no start or end to keep.');
  expect(update).not.toHaveBeenCalled();
});

test('rejects a whole-day event that would end on the date it starts', async () => {
  await expect(updateBody(wholeDayEvent, { endDate: '2026-12-10+09:00' })).rejects.toThrow(
    'An all-day event must end after its start date.',
  );
});

test('rejects a whole-day event that would end before the date it starts', async () => {
  await expect(updateBody(wholeDayEvent, { endDate: '2026-12-09+09:00' })).rejects.toThrow(
    'An all-day event must end after its start date.',
  );
});

test('rejects dates for a timed event', async () => {
  await expect(updateBody(timedEvent, { endDate: '2026-12-11+09:00', startDate: '2026-12-10+09:00' })).rejects.toThrow(
    'A timed event needs `startDate` and `endDate` as date-times with a timezone offset.',
  );
});

test.for(['to', 'cc'] as const)(
  "rejects an edit through an invitee's copy (%s) without updating it",
  async (userType) => {
    const { api, update } = fakeApi({ ...timedEvent, me: meAs(userType) });

    await expect(runCalendarEventUpdate({ api, args: { ...target, title: 'Renamed' } })).rejects.toThrow(
      "Cannot edit an event through an invitee's copy.",
    );
    expect(update).not.toHaveBeenCalled();
  },
);

test("sends an edit on the organizer's own event", async () => {
  await expect(updateBody({ ...timedEvent, me: meAs('from') }, { title: 'Renamed' })).resolves.toStrictEqual({
    subject: 'Renamed',
  });
});
