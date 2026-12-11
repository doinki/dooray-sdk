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
  attendees: z
    .array(z.string())
    .optional()
    .describe('Attendee member ids or `@me`; from member_search. Ids that do not exist are dropped without an error.'),
  body: z.string().optional().describe('Event body as HTML (default: empty).'),
  cc: z
    .array(z.string())
    .optional()
    .describe('CC member ids or `@me`. Ids that do not exist are dropped without an error.'),
  endDate: z
    .string()
    .describe(
      'End — an ISO 8601 date-time with timezone offset (e.g. `2026-12-10T11:00:00+09:00`). For an all-day event, the day after the last day as a date with timezone offset (e.g. `2026-12-11+09:00`).',
    ),
  location: z.string().optional().describe('Location.'),
  ref: calendarScopeShape.ref,
  sendMail: z.boolean().optional().describe('Email invitations to attendees. Defaults to true.'),
  startDate: z
    .string()
    .describe(
      'Start — an ISO 8601 date-time with timezone offset (e.g. `2026-12-10T10:00:00+09:00`). For an all-day event, the first day as a date with timezone offset (e.g. `2026-12-10+09:00`).',
    ),
  title: z.string().trim().describe('Event title.'),
  wholeDayFlag: z
    .boolean()
    .optional()
    .describe('Set to true for an all-day event and pass dates with timezone offsets. Defaults to false.'),
} satisfies Record<keyof CalendarScopedArgs<CalendarEventCreateArgs>, z.ZodType>;

export function registerCalendarEventCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Create an event in a calendar with the caller as organizer. Attendees and CC members get a copy of the event on their default calendars. Recurring events cannot be created through this server.',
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
