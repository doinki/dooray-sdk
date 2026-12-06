import type { DoorayApi } from '@dooray-sdk/client';

import { createMemberIdResolver } from '../../utils/resolve-member-id';

export interface CalendarBusyHoursListArgs {
  members: string[];
  timeMax: string;
  timeMin: string;
}

interface CalendarBusyHoursListContext {
  api: DoorayApi;
  args: CalendarBusyHoursListArgs;
}

export async function runCalendarBusyHoursList({ api, args }: CalendarBusyHoursListContext) {
  const resolveMemberId = createMemberIdResolver(api);
  const organizationMemberIds = await Promise.all(args.members.map(resolveMemberId));

  const { result } = await api.calendar.fetchBusyHours({
    body: { beginDateTime: args.timeMin, endDateTime: args.timeMax, organizationMemberIds },
  });

  return { data: result };
}
