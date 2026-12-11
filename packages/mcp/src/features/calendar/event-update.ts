import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEventUpdateArgs } from '@dooray-sdk/core';
import { runCalendarEventUpdate } from '@dooray-sdk/core';
import { resolveCalendarId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { CalendarScopedArgs } from '../../shared/scope';
import { calendarScopeShape } from '../../shared/scope';

const inputSchema = {
  attendees: z
    .array(z.string())
    .optional()
    .describe(
      'Replacement attendee list of member IDs or `@me`. This removes existing `emailUser` entries. Dooray skips unknown IDs.',
    ),
  body: z.string().optional().describe('New event body as HTML.'),
  cc: z
    .array(z.string())
    .optional()
    .describe(
      'Replacement CC list of member IDs or `@me`. This removes existing `emailUser` entries. Dooray skips unknown IDs.',
    ),
  endDate: z
    .string()
    .optional()
    .describe('New end in the same format as `startDate`. For an all-day event, use the day after its last day.'),
  id: z
    .string()
    .describe(
      "Event ID from the organizer's calendar_event_list entry (`me.userType` = `from`). Pass that entry's `calendar.id` as `ref`.",
    ),
  location: z.string().optional().describe('New location. Pass an empty string to clear it.'),
  ref: calendarScopeShape.ref,
  sendMail: z
    .boolean()
    .optional()
    .describe('Email affected attendees about invitations, changes, or cancellations. Defaults to true.'),
  startDate: z
    .string()
    .optional()
    .describe(
      'New start with a timezone offset. Use an ISO 8601 date-time for a timed event (e.g. `2026-12-10T10:00:00+09:00`) or a date for an all-day event (e.g. `2026-12-10+09:00`). To move the event and keep its duration, also shift `endDate`.',
    ),
  title: z.string().optional().describe('New event title.'),
  wholeDayFlag: z
    .boolean()
    .optional()
    .describe(
      'Use true for an all-day event or false for a timed event. To switch between them, pass both `startDate` and `endDate`.',
    ),
} satisfies Record<keyof CalendarScopedArgs<CalendarEventUpdateArgs>, z.ZodType>;

export function registerCalendarEventUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Edit the organizer's copy of an event. Omitted fields keep their current values. Each supplied attendee or CC list replaces that entire list. Edits to a recurring event apply to every occurrence. Time changes are supported only for nonrecurring events.",
      inputSchema,
      title: 'Update calendar event',
    },
    (args) =>
      runTool(() => {
        const calendarId = resolveCalendarId({ ref: args.ref });

        return runCalendarEventUpdate({ api, args: { ...args, calendarId } }).then((r) => r.data);
      }),
  );
}
