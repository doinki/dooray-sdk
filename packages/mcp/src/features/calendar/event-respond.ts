import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarEventRespondArgs } from '@dooray-sdk/core';
import { runCalendarEventRespond } from '@dooray-sdk/core';
import { CALENDAR_EVENT_RESPONSE_STATUSES } from '@dooray-sdk/core/constants';
import { resolveCalendarId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { CalendarScopedArgs } from '../../shared/scope';
import { calendarScopeShape } from '../../shared/scope';

const inputSchema = {
  id: z.string().describe('Event or occurrence ID from calendar_event_list.'),
  ref: calendarScopeShape.ref.describe(
    'Use `calendar.id` from the same entry as `id`. A delegate responds on behalf of the calendar owner.',
  ),
  status: z.enum(CALENDAR_EVENT_RESPONSE_STATUSES).describe('Attendance response to record.'),
} satisfies Record<keyof CalendarScopedArgs<CalendarEventRespondArgs>, z.ZodType>;

export function registerCalendarEventRespond(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_event_respond',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: [
        'Accept, tentatively accept, or decline an invitation and keep it on the calendar. A change in response sends an email to the organizer. To remove the invitation when declining, use calendar_event_delete.',
        'Only attendees and CC members can respond. If `me.userType` is `from`, use calendar_event_view to check whether the organizer is also listed in `users.to` or `users.cc` and to see their response there.',
        'For recurring events, a response applies to the entire series unless the selected occurrence was edited individually. In that case, it applies only to that occurrence.',
      ].join('\n\n'),
      inputSchema,
      title: 'Respond to calendar invitation',
    },
    (args) =>
      runTool(() => {
        const calendarId = resolveCalendarId({ ref: args.ref });

        return runCalendarEventRespond({ api, args: { ...args, calendarId } }).then((r) => r.data);
      }),
  );
}
