import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectCheckNameArgs } from '@dooray-sdk/core';
import { runProjectCheckName } from '@dooray-sdk/core';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  name: z.string().describe('Proposed project name.'),
} satisfies Record<keyof ProjectCheckNameArgs, z.ZodType>;

export function registerProjectCheckName(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_check_name',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Check whether a proposed project name is valid and available. Returns the name on success or a validation error for a duplicate or invalid name.',
      inputSchema,
      title: 'Check project name availability',
    },
    (args) => runTool(() => runProjectCheckName({ api, args }).then((r) => r.data)),
  );
}
