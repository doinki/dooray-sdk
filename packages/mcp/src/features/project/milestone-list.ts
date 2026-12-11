import type { DoorayApi } from '@dooray-sdk/client';
import type { MilestoneListArgs } from '@dooray-sdk/core';
import { runProjectMilestoneList } from '@dooray-sdk/core';
import { MILESTONE_STATES } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import { pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  page: pageSchema,
  ref: projectScopeShape.ref,
  size: sizeSchema,
  state: z
    .enum(MILESTONE_STATES)
    .optional()
    .describe('Include only milestones in this state. Omit to include both open and closed milestones.'),
} satisfies Record<keyof ProjectScopedArgs<MilestoneListArgs>, z.ZodType>;

export function registerProjectMilestoneList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_milestone_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description: 'List milestones in a project with their IDs, dates, and open or closed status.',
      inputSchema,
      title: 'List project milestones',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectMilestoneList({ api, args: { ...args, projectId } });
      }),
  );
}
