import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskFileUploadArgs } from '@dooray-sdk/core';
import { runTaskFileUpload } from '@dooray-sdk/core';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  contentType: z
    .string()
    .optional()
    .describe('MIME type (default: inferred from the file extension, else application/octet-stream).'),
  filePath: z
    .string()
    .describe("Absolute path of the file on the server host; the attachment keeps this file's base name."),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskFileUploadArgs>, z.ZodType>;

export function registerTaskFileUpload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_file_upload',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Attach a file from the server host to a task. The returned `id` can be passed in fileIds to task_comment_create or task_comment_update.',
      inputSchema,
      title: 'Upload task file',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskFileUpload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
