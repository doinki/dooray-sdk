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
      'Member whose projects to list — a member id, or `me` or `@me` for the caller; from member_search (default: `me`).',
    ),
  page: pageSchema,
  scope: z
    .enum(PROJECT_SCOPES)
    .optional()
    .describe(
      'Filter by access scope — `private` for members-only projects or `public` for projects open to any non-guest organization member (default: both).',
    ),
  size: sizeSchema,
  state: z.enum(PROJECT_STATES).optional().describe('Filter by state (default: `active`).'),
  type: z
    .enum(PROJECT_TYPES)
    .optional()
    .describe(
      'Filter by kind of project — `public` for regular projects or `private` for personal projects (default: `public`).',
    ),
} satisfies Record<keyof ProjectListArgs, z.ZodType>;

export function registerProjectList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'List the projects a member belongs to (default: the caller). Use it to resolve a project name, returned as `code`, to its id. The state and type filters apply even when omitted (see their defaults), so try their other values when a project is missing.',
      inputSchema,
      title: 'List projects',
    },
    (args) => runTool(() => runProjectList({ api, args })),
  );
}
