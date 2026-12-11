import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskMoveArgs } from '@dooray-sdk/core';
import { runTaskMove } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  includeSubTasks: z.boolean().optional().describe('Move subtasks with the task. Defaults to true.'),
  ref: taskScopeShape.ref,
  targetProjectId: z.string().describe('Destination project ID from project_list.'),
} satisfies Record<keyof TaskScopedArgs<TaskMoveArgs>, z.ZodType>;

export function registerTaskMove(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_move',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: 'Move a task to another project and clear its milestone and tags.',
      inputSchema,
      title: 'Move task to another project',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskMove({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
