import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEventCreateArgs } from '@dooray-sdk/core';
import { runCalendarEventCreate } from '@dooray-sdk/core';
import { resolveCalendarId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { CalendarScopedArgs } from '../../shared/scope';
import { calendarScopeShape } from '../../shared/scope';

const inputSchema = {
  attendees: z.array(z.string()).optional().describe('Member IDs from member_search or `@me` to invite as attendees.'),
  body: z.string().optional().describe('Event description in HTML. Defaults to an empty string.'),
  cc: z.array(z.string()).optional().describe('Member IDs from member_search or `@me` to include as CC recipients.'),
  endDate: z
    .string()
    .describe(
      'End in the same format as `startDate`. For an all-day event, use the date after the last day, such as `2026-12-11+09:00` for an event on December 10.',
    ),
  location: z.string().optional().describe('Location.'),
  ref: calendarScopeShape.ref,
  sendMail: z.boolean().optional().describe('Email invitations to attendees. Defaults to true.'),
  startDate: z
    .string()
    .describe(
      'Start with a UTC offset. Use an ISO 8601 date-time for a timed event (`2026-12-10T10:00:00+09:00`) or a date for an all-day event (`2026-12-10+09:00`).',
    ),
  title: z.string().trim().describe('Event title.'),
  wholeDayFlag: z.boolean().optional().describe('Set to true for an all-day event. Defaults to false.'),
} satisfies Record<keyof CalendarScopedArgs<CalendarEventCreateArgs>, z.ZodType>;

export function registerCalendarEventCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Create a nonrecurring event with the caller as organizer. Attendees and CC members receive a copy on their default calendars. Dooray silently ignores member IDs that do not exist.',
      inputSchema,
      title: 'Create calendar event',
    },
    (args) =>
      runTool(() => {
        const calendarId = resolveCalendarId({ ref: args.ref });

        return runCalendarEventCreate({ api, args: { ...args, calendarId } }).then((r) => r.data);
      }),
  );
}
