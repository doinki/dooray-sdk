import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskSetParentArgs } from '@dooray-sdk/core';
import { runTaskSetParent } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  parentId: z.string().describe('ID of a top-level task in the same project, available from task_list.'),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskSetParentArgs>, z.ZodType>;

export function registerTaskSetParent(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_set_parent',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Set or replace a task's parent within the same project. Removing a parent requires a separate Dooray API call.",
      inputSchema,
      title: 'Set task parent',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskSetParent({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
