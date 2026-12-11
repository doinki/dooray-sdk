import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskSetStatusArgs } from '@dooray-sdk/core';
import { runTaskSetStatus } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  ref: taskScopeShape.ref,
  statusId: z.string().describe("Status ID from project_status_list for this task's project."),
} satisfies Record<keyof TaskScopedArgs<TaskSetStatusArgs>, z.ZodType>;

export function registerTaskSetStatus(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_set_status',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Change the task's overall status. To reopen a closed task, choose a status outside the `closed` class.",
      inputSchema,
      title: 'Set overall task status',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskSetStatus({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
