import type { DoorayApi } from '@dooray-sdk/client';
import type { MilestoneCreateArgs } from '@dooray-sdk/core';
import { runProjectMilestoneCreate } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  endDate: z.string().optional().describe('End date with a UTC offset, such as `2026-08-22+09:00`.'),
  name: z.string().trim().describe('Milestone name.'),
  ref: projectScopeShape.ref,
  startDate: z.string().optional().describe('Start date with a UTC offset, such as `2026-06-22+09:00`.'),
} satisfies Record<keyof ProjectScopedArgs<MilestoneCreateArgs>, z.ZodType>;

export function registerProjectMilestoneCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_milestone_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Create an open milestone in the project. Supply both dates for a scheduled milestone or omit both for an undated milestone.',
      inputSchema,
      title: 'Create project milestone',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectMilestoneCreate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
