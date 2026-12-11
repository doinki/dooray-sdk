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
    .describe('File MIME type. Omit to infer it from the extension, with `application/octet-stream` as the fallback.'),
  filePath: z.string().describe('Path to the source file on the server host. The upload preserves the filename.'),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskFileUploadArgs>, z.ZodType>;

export function registerTaskFileUpload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_file_upload',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Attach a file from the MCP server host to a task. Use the returned `id` in `fileIds` to attach it to a comment with task_comment_create or task_comment_update.',
      inputSchema,
      title: 'Upload task attachment',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskFileUpload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
