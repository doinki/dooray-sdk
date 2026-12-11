import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskFileDeleteArgs } from '@dooray-sdk/core';
import { runTaskFileDelete } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  fileId: z.string().describe('File ID from task_file_list for this task.'),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskFileDeleteArgs>, z.ZodType>;

export function registerTaskFileDelete(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_file_delete',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: 'Permanently delete a file attachment from a task.',
      inputSchema,
      title: 'Delete task attachment',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskFileDelete({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
