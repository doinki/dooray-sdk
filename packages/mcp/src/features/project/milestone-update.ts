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
  endDate: z
    .string()
    .optional()
    .describe(
      'End date with a timezone offset (e.g. `2026-08-22+09:00`). Also pass `startDate` if the milestone has no start date.',
    ),
  id: z.string().describe('Milestone id; from project_milestone_list.'),
  name: z.string().optional().describe('New milestone name.'),
  ref: projectScopeShape.ref,
  startDate: z
    .string()
    .optional()
    .describe(
      'Start date with a timezone offset (e.g. `2026-07-22+09:00`). Also pass `endDate` if the milestone has no end date.',
    ),
  state: z.enum(MILESTONE_STATES).optional().describe('Use `open` to reopen the milestone or `closed` to close it.'),
} satisfies Record<keyof ProjectScopedArgs<MilestoneUpdateArgs>, z.ZodType>;

export function registerProjectMilestoneUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_milestone_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Update a milestone's name, date range, or state. Omitted fields keep the values read at the start of the update.",
      inputSchema,
      title: 'Update milestone',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectMilestoneUpdate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
