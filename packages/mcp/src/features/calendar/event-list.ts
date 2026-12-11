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
    .describe('Exclusive end of the range as an ISO 8601 date-time with a UTC offset, up to 50 days after `timeMin`.'),
  timeMin: z.iso
    .datetime({ offset: true })
    .describe(
      'Inclusive start of the range as an ISO 8601 date-time with a UTC offset, such as `2026-12-01T00:00:00+09:00`.',
    ),
} satisfies Record<keyof CalendarEventListArgs, z.ZodType>;

export function registerCalendarEventList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'List events that overlap the requested time range. Results are grouped by calendar and may appear out of chronological order. Each occurrence in a series has its own ID. Use calendar_event_view for the body and attendee list when available.',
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
