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
      'Pass 1–20 member IDs from member_search or use `@me` for the caller. A malformed ID or a list with no existing members causes a server error.',
    ),
  timeMax: z.iso
    .datetime({ offset: true })
    .describe('End of the range — an ISO 8601 date-time with timezone offset; less than 7 days after timeMin.'),
  timeMin: z.iso
    .datetime({ offset: true })
    .describe('Start of the range — an ISO 8601 date-time with timezone offset (e.g. `2026-12-14T00:00:00+09:00`).'),
} satisfies Record<keyof CalendarBusyHoursListArgs, z.ZodType>;

export function registerCalendarBusyHoursList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_busy_hours_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        "Find busy times, office hours, and absences (`outOfOfficeHours`) over a range shorter than 7 days. Match results by `member.id`. Availability is unknown for anyone missing from the response. Only events on each member's default calendar count toward `busyHours`. Intervals may overlap or appear out of order.",
      inputSchema,
      title: 'List busy hours',
    },
    (args) => runTool(() => runCalendarBusyHoursList({ api, args })),
  );
}
