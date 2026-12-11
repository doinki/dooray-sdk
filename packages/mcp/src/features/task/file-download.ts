import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskFileDownloadArgs } from '@dooray-sdk/core';
import { runTaskFileDownload } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  fileId: z.string().describe('File ID from task_file_list for this task.'),
  outputPath: z
    .string()
    .describe(
      'Destination path on the server host, including the filename (such as `/tmp/report.pdf`). The directory must exist. The download overwrites an existing file.',
    ),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskFileDownloadArgs>, z.ZodType>;

export function registerTaskFileDownload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_file_download',
    {
      annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Save a task attachment to the MCP server host and return its path and size in bytes.',
      inputSchema,
      title: 'Download task attachment',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskFileDownload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
