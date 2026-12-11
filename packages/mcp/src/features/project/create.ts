import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectCreateArgs } from '@dooray-sdk/core';
import { runProjectCreate } from '@dooray-sdk/core';
import { PROJECT_SCOPES } from '@dooray-sdk/core/constants';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  categoryId: z
    .string()
    .optional()
    .describe('Category ID from project_category_list. Omit to create the project without a category.'),
  description: z.string().optional().describe('Project description.'),
  name: z.string().describe('Unique project name. Use project_check_name to check availability and syntax.'),
  scope: z
    .enum(PROJECT_SCOPES)
    .describe('Use `private` for project members only or `public` for all non-guest organization members.'),
} satisfies Record<keyof ProjectCreateArgs, z.ZodType>;

export function registerProjectCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: "Create a project in the caller's organization and return its ID.",
      inputSchema,
      title: 'Create project',
    },
    (args) => runTool(() => runProjectCreate({ api, args }).then((r) => r.data)),
  );
}
