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
      'Replacement attendee list. Use member IDs from member_search or `@me`. Pass an empty list to clear attendees.',
    ),
  body: z.string().optional().describe('New event description in HTML.'),
  cc: z
    .array(z.string())
    .optional()
    .describe(
      'Replacement CC list. Use member IDs from member_search or `@me`. Pass an empty list to clear CC recipients.',
    ),
  endDate: z
    .string()
    .optional()
    .describe('New end in the same format as `startDate`. For an all-day event, use the day after its last day.'),
  id: z
    .string()
    .describe(
      "Event ID from the organizer's calendar_event_list entry. Look for `me.userType` set to `from` and pass the matching `calendar.id` as `ref`.",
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
      'New start with a UTC offset. Use an ISO 8601 date-time for a timed event (`2026-12-10T10:00:00+09:00`) or a date for an all-day event (`2026-12-10+09:00`). To keep the duration when moving the event, also shift `endDate`.',
    ),
  title: z.string().optional().describe('New event title.'),
  wholeDayFlag: z
    .boolean()
    .optional()
    .describe(
      'Set to true for an all-day event or false for a timed event. Changing this value requires both `startDate` and `endDate`.',
    ),
} satisfies Record<keyof CalendarScopedArgs<CalendarEventUpdateArgs>, z.ZodType>;

export function registerCalendarEventUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: [
        "Update the organizer's copy of an event. Omitted fields keep their values. Edits to recurring events apply to the entire series. Only nonrecurring events support time changes.",
        'Replacing the attendee or CC list removes existing `emailUser` entries from that list. Dooray silently ignores member IDs that do not exist.',
      ].join('\n\n'),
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
