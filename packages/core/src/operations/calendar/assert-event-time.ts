import { z } from 'zod';

import { DoorayError } from '../../errors/surface';

const DATE_WITH_OFFSET = z.templateLiteral([z.iso.date(), z.enum(['+', '-']), z.iso.time({ precision: -1 })]);
// Since zod 4.6 a datetime with `Z` or an offset requires seconds by default, so accept the minute-precision form explicitly as well.
const DATE_TIME_WITH_OFFSET = z.union([
  z.iso.datetime({ offset: true }),
  z.iso.datetime({ offset: true, precision: -1 }),
]);

export function assertEventTime(startDate: string, endDate: string, wholeDayFlag: boolean): void {
  // The API stores dates sent without wholeDayFlag as a 24-hour timed event and rejects other mismatches and impossible dates or offsets with errors that name no field.
  if (wholeDayFlag && !(isDateWithOffset(startDate) && isDateWithOffset(endDate))) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass dates with offset (e.g. `2026-12-25+09:00` to `2026-12-26+09:00` for one day), or set wholeDayFlag to false to pass date-times.',
      message: 'For an all-day event, pass startDate and endDate as dates with a timezone offset.',
    });
  }

  if (!wholeDayFlag && !(isDateTimeWithOffset(startDate) && isDateTimeWithOffset(endDate))) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass date-times with offset (e.g. `2026-12-10T10:00:00+09:00`), or set wholeDayFlag to true to pass dates.',
      message: 'For a timed event, pass startDate and endDate as date-times with a timezone offset.',
    });
  }

  // The API accepts a same-day range but stores a zero-length event that the list for that day does not return.
  if (wholeDayFlag && startDate.slice(0, 10) >= endDate.slice(0, 10)) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass endDate as the day after the last day (e.g. `2026-12-25+09:00` to `2026-12-26+09:00` for one day).',
      message: 'An all-day event must end after its start date.',
    });
  }
}

function isDateWithOffset(value: string): boolean {
  return DATE_WITH_OFFSET.safeParse(value).success;
}

function isDateTimeWithOffset(value: string): boolean {
  return DATE_TIME_WITH_OFFSET.safeParse(value).success;
}
