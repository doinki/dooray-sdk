import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskSetAssigneeStatusArgs } from '@dooray-sdk/core';
import { runTaskSetAssigneeStatus } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  memberId: z
    .string()
    .describe('Member ID of an assignee listed in `users.to` by task_view, or `@me` if the caller is an assignee.'),
  ref: taskScopeShape.ref,
  statusId: z.string().describe("Status ID from project_status_list for this task's project."),
} satisfies Record<keyof TaskScopedArgs<TaskSetAssigneeStatusArgs>, z.ZodType>;

export function registerTaskSetAssigneeStatus(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_set_assignee_status',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: "Set one assignee's status on a task. Use task_set_status to change the overall task status.",
      inputSchema,
      title: 'Set task assignee status',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskSetAssigneeStatus({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
