import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarViewArgs } from '@dooray-sdk/core';
import { runCalendarView } from '@dooray-sdk/core';
import { resolveCalendarId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { z } from 'zod';

import { runTool } from '../../shared/result';
import type { CalendarScopedArgs } from '../../shared/scope';
import { calendarScopeShape } from '../../shared/scope';

const inputSchema = {
  ref: calendarScopeShape.ref,
} satisfies Record<keyof CalendarScopedArgs<CalendarViewArgs>, z.ZodType>;

export function registerCalendarView(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_view',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description: "Get a calendar's members (`calendarMemberList`) and the caller's role (`me.role`).",
      inputSchema,
      title: 'View calendar',
    },
    (args) =>
      runTool(() => {
        const calendarId = resolveCalendarId({ ref: args.ref });

        return runCalendarView({ api, args: { ...args, calendarId } }).then((r) => r.data);
      }),
  );
}
