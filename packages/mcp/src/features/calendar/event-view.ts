import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEventViewArgs } from '@dooray-sdk/core';
import { runCalendarEventView } from '@dooray-sdk/core';
import { resolveCalendarId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { CalendarScopedArgs } from '../../shared/scope';
import { calendarScopeShape } from '../../shared/scope';

const inputSchema = {
  id: z.string().describe('Event or occurrence ID from calendar_event_list. Pass the matching `calendar.id` as `ref`.'),
  ref: calendarScopeShape.ref,
} satisfies Record<keyof CalendarScopedArgs<CalendarEventViewArgs>, z.ZodType>;

export function registerCalendarEventView(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_view',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Get event details, including the body, participants (`users`), and recurrence rule (`recurrenceRule`) when available.',
      inputSchema,
      title: 'View calendar event',
    },
    (args) =>
      runTool(() => {
        const calendarId = resolveCalendarId({ ref: args.ref });

        return runCalendarEventView({ api, args: { ...args, calendarId } }).then((r) => r.data);
      }),
  );
}
