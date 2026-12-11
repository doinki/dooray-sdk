import type { DoorayApi } from '@dooray-sdk/client';
import type { TagGroupUpdateArgs } from '@dooray-sdk/core';
import { runProjectTagGroupUpdate } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  id: z.string().describe('Group ID from `tagGroup.id` in project_tag_list.'),
  ref: projectScopeShape.ref,
  required: z
    .boolean()
    .optional()
    .describe('Require at least one tag from the group on new tasks (`tagGroup.mandatory`).'),
  singleSelect: z.boolean().optional().describe('Limit new tasks to one tag from the group (`tagGroup.selectOne`).'),
} satisfies Record<keyof ProjectScopedArgs<TagGroupUpdateArgs>, z.ZodType>;

export function registerProjectTagGroupUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_tag_group_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: 'Update the rules for selecting tags from a project tag group when creating tasks.',
      inputSchema,
      title: 'Update tag group rules',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectTagGroupUpdate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
