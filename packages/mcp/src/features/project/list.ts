import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectListArgs } from '@dooray-sdk/core';
import { runProjectList } from '@dooray-sdk/core';
import { PROJECT_SCOPES, PROJECT_STATES, PROJECT_TYPES } from '@dooray-sdk/core/constants';
import { pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  member: z
    .string()
    .default('me')
    .describe(
      'Organization member ID from member_search. Defaults to `me` for the caller. Passing `@me` drops the membership filter.',
    ),
  page: pageSchema,
  scope: z
    .enum(PROJECT_SCOPES)
    .optional()
    .describe(
      'Filter by access. Use `private` for members-only projects or `public` for projects open to non-guest organization members.',
    ),
  size: sizeSchema,
  state: z.enum(PROJECT_STATES).optional().describe('Project state to include. Defaults to `active`.'),
  type: z
    .enum(PROJECT_TYPES)
    .optional()
    .describe(
      'Use `private` for personal projects. Omitting both `type` and `scope` lists regular projects of either scope. Setting `type` to `public` lists regular projects and defaults `scope` to `private`.',
    ),
} satisfies Record<keyof ProjectListArgs, z.ZodType>;

export function registerProjectList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'List the projects a member belongs to. Each result includes the project ID and the project name in `code`.',
      inputSchema,
      title: 'List projects by member',
    },
    (args) => runTool(() => runProjectList({ api, args })),
  );
}
