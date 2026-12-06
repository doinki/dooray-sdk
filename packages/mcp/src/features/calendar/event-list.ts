import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEventListArgs } from '@dooray-sdk/core';
import { runCalendarEventList } from '@dooray-sdk/core';
import { resolveCalendarId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  calendarIds: z
    .array(z.string())
    .optional()
    .describe('Calendar IDs from calendar_list. Omit to include all accessible calendars, including subscriptions.'),
  timeMax: z.iso
    .datetime({ offset: true })
    .describe(
      'End of the range — an ISO 8601 date-time with timezone offset (e.g. `2026-12-15T00:00:00+09:00`); at most 50 days after timeMin.',
    ),
  timeMin: z.iso
    .datetime({ offset: true })
    .describe('Start of the range — an ISO 8601 date-time with timezone offset (e.g. `2026-12-01T00:00:00+09:00`).'),
} satisfies Record<keyof CalendarEventListArgs, z.ZodType>;

export function registerCalendarEventList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'List events overlapping a range of up to 50 days. To search one calendar, pass its ID in `calendarIds`. Results are grouped by calendar and may be out of time order. Each recurring occurrence has its own ID. Use calendar_event_view for the body and attendees when available.',
      inputSchema,
      title: 'List calendar events',
    },
    (args) =>
      runTool(() => {
        const calendarIds = args.calendarIds?.map((ref) => resolveCalendarId({ ref }));

        return runCalendarEventList({ api, args: { ...args, calendarIds } });
      }),
  );
}
