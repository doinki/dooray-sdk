import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectCheckNameArgs } from '@dooray-sdk/core';
import { runProjectCheckName } from '@dooray-sdk/core';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  name: z.string().describe('Project name to check.'),
} satisfies Record<keyof ProjectCheckNameArgs, z.ZodType>;

export function registerProjectCheckName(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_check_name',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Check whether a project name can be used. Returns the name if it is available; otherwise fails with a `validation` error whose message names the cause: `USER_INVALID_PROJECT_CODE_DUPLICATE` if the name is taken or `USER_INVALID_PROJECT_CODE_SYNTAX` if it is invalid (e.g. disallowed characters).',
      inputSchema,
      title: 'Check project name',
    },
    (args) => runTool(() => runProjectCheckName({ api, args }).then((r) => r.data)),
  );
}
