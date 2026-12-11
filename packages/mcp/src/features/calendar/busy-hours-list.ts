import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarBusyHoursListArgs } from '@dooray-sdk/core';
import { runCalendarBusyHoursList } from '@dooray-sdk/core';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  members: z
    .array(z.string())
    .describe(
      'One to 20 member IDs from member_search. Use `@me` for the caller. Malformed IDs or a list with no existing members cause a server error.',
    ),
  timeMax: z.iso
    .datetime({ offset: true })
    .describe('End of the range as an ISO 8601 date-time with a UTC offset, less than seven days after `timeMin`.'),
  timeMin: z.iso
    .datetime({ offset: true })
    .describe('Start of the range as an ISO 8601 date-time with a UTC offset, such as `2026-12-14T00:00:00+09:00`.'),
} satisfies Record<keyof CalendarBusyHoursListArgs, z.ZodType>;

export function registerCalendarBusyHoursList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_busy_hours_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        "Find members' busy times, office hours, and absences. Match results by `member.id`. A missing member has unknown availability. Only events on a member's default calendar count toward `busyHours`. Intervals may overlap or appear out of order.",
      inputSchema,
      title: 'List member busy hours',
    },
    (args) => runTool(() => runCalendarBusyHoursList({ api, args })),
  );
}
