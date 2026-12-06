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
      'When deleting an occurrence as organizer, use `this` for that occurrence (default), `wholeFromThis` for that and later occurrences, or `whole` for the entire series.',
    ),
  id: z
    .string()
    .describe(
      'Event or occurrence ID from calendar_event_list. A series ID (`masterScheduleId`) always affects the entire series.',
    ),
  ref: calendarScopeShape.ref.describe(
    'Use `calendar.id` from the same entry as `id`. Choose `me.userType` = `from` to delete as organizer, or `to` or `cc` to decline as an invitee.',
  ),
} satisfies Record<keyof CalendarScopedArgs<CalendarEventDeleteArgs>, z.ZodType>;

export function registerCalendarEventDelete(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_delete',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        'Permanently delete an event as its organizer or decline an invitation as an invitee. Invitees can decline a recurring invitation only for the entire series.',
      inputSchema,
      title: 'Delete event or decline invitation',
    },
    (args) =>
      runTool(() => {
        const calendarId = resolveCalendarId({ ref: args.ref });

        return runCalendarEventDelete({ api, args: { ...args, calendarId } }).then((r) => r.data);
      }),
  );
}
