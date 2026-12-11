import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectViewArgs } from '@dooray-sdk/core';
import { runProjectView } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  ref: projectScopeShape.ref,
} satisfies Record<keyof ProjectScopedArgs<ProjectViewArgs>, z.ZodType>;

export function registerProjectView(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_view',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Get project details, the category path, member count, task statuses, open and closed milestones, and tags. Use project_member_list for individual members and project_tag_list for tag group rules.',
      inputSchema,
      title: 'View project overview',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectView({ api, args: { projectId } });
      }),
  );
}
