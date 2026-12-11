import type { DoorayApi } from '@dooray-sdk/client';
import type { MilestoneUpdateArgs } from '@dooray-sdk/core';
import { runProjectMilestoneUpdate } from '@dooray-sdk/core';
import { MILESTONE_STATES } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  endDate: z.string().optional().describe('End date with a UTC offset, such as `2026-08-22+09:00`.'),
  id: z.string().describe('Milestone ID from project_milestone_list.'),
  name: z.string().optional().describe('New milestone name.'),
  ref: projectScopeShape.ref,
  startDate: z.string().optional().describe('Start date with a UTC offset, such as `2026-06-22+09:00`.'),
  state: z.enum(MILESTONE_STATES).optional().describe('Set to `closed` to close the milestone or `open` to reopen it.'),
} satisfies Record<keyof ProjectScopedArgs<MilestoneUpdateArgs>, z.ZodType>;

export function registerProjectMilestoneUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_milestone_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Update a milestone's name, dates, or state. Omitted fields keep the values read at the start of the update. To add dates to an undated milestone, supply both dates.",
      inputSchema,
      title: 'Update project milestone',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectMilestoneUpdate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
