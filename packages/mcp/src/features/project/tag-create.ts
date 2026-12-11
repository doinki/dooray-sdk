import type { DoorayApi } from '@dooray-sdk/client';
import type { TagCreateArgs } from '@dooray-sdk/core';
import { runProjectTagCreate } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  color: z.string().describe('Six-digit hexadecimal color without the leading `#`, such as `ffffff`.'),
  name: z
    .string()
    .describe(
      'Tag name. Use `Group:Tag`, such as `Priority:High`, to create a grouped tag. Dooray creates the group if needed.',
    ),
  ref: projectScopeShape.ref,
} satisfies Record<keyof ProjectScopedArgs<TagCreateArgs>, z.ZodType>;

export function registerProjectTagCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_tag_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Create a tag for use on tasks in the project and return its ID.',
      inputSchema,
      title: 'Create project tag',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectTagCreate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
