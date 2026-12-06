import type { DoorayApi } from '@dooray-sdk/client';
import { expect, test, vi } from 'vitest';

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
