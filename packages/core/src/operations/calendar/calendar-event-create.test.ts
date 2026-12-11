import type { DoorayApi } from '@dooray-sdk/client';

import { runCalendarEventCreate } from './calendar-event-create';

test('rejects dates without wholeDayFlag before creating the event', async () => {
  const create = vi.fn<DoorayApi['calendarEvent']['create']>();
  const api = { calendarEvent: { create } } as unknown as DoorayApi;

  await expect(
    runCalendarEventCreate({
      api,
      args: { calendarId: '1', endDate: '2026-12-11+09:00', startDate: '2026-12-10+09:00', title: 'Offsite' },
    }),
  ).rejects.toThrow('For a timed event, pass startDate and endDate as date-times with a timezone offset.');
  expect(create).not.toHaveBeenCalled();
});

test('passes sendMail through to the body', async () => {
  const create = vi.fn<DoorayApi['calendarEvent']['create']>().mockResolvedValue({ result: { id: '2' } } as never);
  const api = { calendarEvent: { create } } as unknown as DoorayApi;

  await expect(
    runCalendarEventCreate({
      api,
      args: {
        calendarId: '1',
        endDate: '2026-12-10T11:00:00+09:00',
        sendMail: false,
        startDate: '2026-12-10T10:00:00+09:00',
        title: 'Offsite',
      },
    }),
  ).resolves.toStrictEqual({ data: { id: '2' } });
  expect(create.mock.calls[0]?.[0].body.sendMail).toBe(false);
});
