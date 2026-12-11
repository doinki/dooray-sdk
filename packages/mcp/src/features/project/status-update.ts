import type { DoorayApi } from '@dooray-sdk/client';
import type { StatusUpdateArgs } from '@dooray-sdk/core';
import { runProjectStatusUpdate } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import { localeNamesSchema, statusClassSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  class: statusClassSchema.optional(),
  id: z.string().describe('Status ID from project_status_list.'),
  localeNames: localeNamesSchema.describe(
    'Display names to update by locale (`names` in project_status_list). Other locales keep their names.',
  ),
  name: z.string().optional().describe('Display name for locales without an entry in `localeNames`.'),
  order: z.number().int().optional().describe('Position within the status class. Lower values appear first.'),
  ref: projectScopeShape.ref,
} satisfies Record<keyof ProjectScopedArgs<StatusUpdateArgs>, z.ZodType>;

export function registerProjectStatusUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_status_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        'Update a task status definition for the project. Omitted fields keep their values, except that changing the class resets the sort order. Use task_set_status to change the status of an individual task.',
      inputSchema,
      title: 'Update task status definition',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectStatusUpdate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
