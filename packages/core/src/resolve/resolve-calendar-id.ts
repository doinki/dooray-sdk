import { RefError } from './errors';
import { DOORAY_ID_PATTERN } from './ref-format';

export function resolveCalendarId({ ref }: { ref: string }): string {
  const trimmed = ref?.trim();

  if (!DOORAY_ID_PATTERN.test(trimmed)) {
    throw new RefError(trimmed, 'Pass a 19-digit calendar ID from calendar_list.');
  }

  return trimmed;
}
