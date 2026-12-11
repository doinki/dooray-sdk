import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskFileViewArgs } from '@dooray-sdk/core';
import { runTaskFileView } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  fileId: z.string().describe('File ID from task_file_list for this task.'),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskFileViewArgs>, z.ZodType>;

export function registerTaskFileView(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_file_view',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Get metadata for one task attachment, including its name, size, MIME type, and creator. Use task_file_download to retrieve the file.',
      inputSchema,
      title: 'View task attachment metadata',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskFileView({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
