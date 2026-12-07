import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEventUser } from '@dooray-sdk/client/calendar';

import { createMemberIdResolver } from './resolve-member-id';

export async function buildCalendarEventUsers(
  api: DoorayApi,
  args: { attendees?: string[]; cc?: string[] },
): Promise<{ cc?: CalendarEventUser[]; to?: CalendarEventUser[] }> {
  const resolveMemberId = createMemberIdResolver(api);

  const [to, cc] = await Promise.all([
    toMemberUsers(args.attendees, resolveMemberId),
    toMemberUsers(args.cc, resolveMemberId),
  ]);

  return { cc, to };
}

async function toMemberUsers(
  values: string[] | undefined,
  resolveMemberId: (value: string) => Promise<string>,
): Promise<CalendarEventUser[] | undefined> {
  if (!values) {
    return;
  }

  const ids = await Promise.all(values.map((value) => resolveMemberId(value)));

  return ids.map((organizationMemberId) => ({ member: { organizationMemberId }, type: 'member' }));
}
