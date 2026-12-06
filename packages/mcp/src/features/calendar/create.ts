import type { DoorayApi } from '@dooray-sdk/client';
import type { CalendarCreateArgs } from '@dooray-sdk/core';
import { runCalendarCreate } from '@dooray-sdk/core';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  name: z.string().trim().describe('Calendar name.'),
} satisfies Record<keyof CalendarCreateArgs, z.ZodType>;

export function registerCalendarCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'calendar_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Create a private calendar owned by the caller.',
      inputSchema,
      title: 'Create calendar',
    },
    (args) => runTool(() => runCalendarCreate({ api, args }).then((r) => r.data)),
  );
}
