import type { DoorayApi } from '@dooray-sdk/client';
import type { StatusDeleteArgs } from '@dooray-sdk/core';
import { runProjectStatusDelete } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  id: z.string().describe('ID of the status to delete, from project_status_list.'),
  moveTo: z.string().describe('ID of the replacement status in the same project, from project_status_list.'),
  ref: projectScopeShape.ref,
} satisfies Record<keyof ProjectScopedArgs<StatusDeleteArgs>, z.ZodType>;

export function registerProjectStatusDelete(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_status_delete',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: 'Permanently delete a status from the project and assign its tasks to the replacement status.',
      inputSchema,
      title: 'Delete project task status',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectStatusDelete({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
