import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarListArgs } from '@dooray-sdk/core';
import { runCalendarList } from '@dooray-sdk/core';
import { pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  page: pageSchema,
  size: sizeSchema,
} satisfies Record<keyof CalendarListArgs, z.ZodType>;

export function registerCalendarList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        "List accessible calendars, including subscriptions. The caller's default calendar has `me.default` set to true.",
      inputSchema,
      title: 'List calendars',
    },
    (args) => runTool(() => runCalendarList({ api, args })),
  );
}
