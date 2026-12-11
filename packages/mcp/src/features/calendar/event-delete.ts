import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEventDeleteArgs } from '@dooray-sdk/core';
import { runCalendarEventDelete } from '@dooray-sdk/core';
import { CALENDAR_EVENT_DELETE_TYPES } from '@dooray-sdk/core/constants';
import { resolveCalendarId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { CalendarScopedArgs } from '../../shared/scope';
import { calendarScopeShape } from '../../shared/scope';

const inputSchema = {
  deleteType: z
    .enum(CALENDAR_EVENT_DELETE_TYPES)
    .optional()
    .describe(
      'With an occurrence ID, organizers can delete that occurrence (`this`, the default), that occurrence and all later ones (`wholeFromThis`), or the entire series (`whole`).',
    ),
  id: z
    .string()
    .describe(
      'Event or occurrence ID from calendar_event_list. A series ID (`masterScheduleId`) always affects the entire series.',
    ),
  ref: calendarScopeShape.ref.describe(
    'Use `calendar.id` from the matching calendar_event_list entry. Check `me.userType` for the organizer (`from`) or an invitee (`to` or `cc`).',
  ),
} satisfies Record<keyof CalendarScopedArgs<CalendarEventDeleteArgs>, z.ZodType>;

export function registerCalendarEventDelete(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_delete',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        'As the organizer, permanently delete an event. As an invitee, decline the invitation and remove it from the calendar. Invitees can remove a recurring invitation only for the entire series. Use calendar_event_respond to decline and keep the event on the calendar.',
      inputSchema,
      title: 'Delete event or remove invitation',
    },
    (args) =>
      runTool(() => {
        const calendarId = resolveCalendarId({ ref: args.ref });

        return runCalendarEventDelete({ api, args: { ...args, calendarId } }).then((r) => r.data);
      }),
  );
}
