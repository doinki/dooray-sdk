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
  id: z.string().describe('Tag group id; the `tagGroup.id` from project_tag_list.'),
  ref: projectScopeShape.ref,
  required: z
    .boolean()
    .optional()
    .describe('Require at least one tag from this group on each task (`tagGroup.mandatory` in project_tag_list).'),
  singleSelect: z
    .boolean()
    .optional()
    .describe('Limit each task to one tag from this group (`tagGroup.selectOne` in project_tag_list).'),
} satisfies Record<keyof ProjectScopedArgs<TagGroupUpdateArgs>, z.ZodType>;

export function registerProjectTagGroupUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_tag_group_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: "Update a tag group's selection rules. Omitted rules keep their current values.",
      inputSchema,
      title: 'Update tag group',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectTagGroupUpdate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
