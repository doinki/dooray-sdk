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
  id: z.string().describe('Status id to update; from project_status_list.'),
  localeNames: localeNamesSchema.describe(
    'Display names for the locales to update (`names` in project_status_list). Other locales keep their names.',
  ),
  name: z.string().optional().describe('Fallback display name for locales without an entry in `localeNames`.'),
  order: z.number().int().optional().describe('Sort order within the class. Lower values appear first.'),
  ref: projectScopeShape.ref,
} satisfies Record<keyof ProjectScopedArgs<StatusUpdateArgs>, z.ZodType>;

export function registerProjectStatusUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_status_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        'Edit a status definition for the project. Omitted fields keep their values, except that changing `class` resets the sort order. To change the status of one task, use task_set_status.',
      inputSchema,
      title: 'Edit project status definition',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectStatusUpdate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
