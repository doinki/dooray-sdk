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
  fileId: z.string().describe('Attachment file id; from task_file_list.'),
  outputPath: z
    .string()
    .describe(
      "Absolute path on the server host, including the filename (e.g. `/tmp/report.pdf`); the directory must already exist, and any existing file is overwritten. The attachment's original name is not applied automatically.",
    ),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskFileDownloadArgs>, z.ZodType>;

export function registerTaskFileDownload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_file_download',
    {
      annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Download a task attachment to outputPath on the server host.',
      inputSchema,
      title: 'Download task file',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskFileDownload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
