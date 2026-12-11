import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskCommentCreateArgs } from '@dooray-sdk/core';
import { runTaskCommentCreate } from '@dooray-sdk/core';
import { BODY_MIME_TYPES } from '@dooray-sdk/core/constants';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { BODY_SYNTAX_HINT } from '../../shared/body-syntax';
import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  body: z
    .string()
    .describe(
      `Comment body. Prefix a mention with \`->\` to replace the assignees and move the previous assignees to CC, or \`->>\` to add an assignee. ${BODY_SYNTAX_HINT}`,
    ),
  fileIds: z
    .array(z.string())
    .optional()
    .describe('IDs of files on this task to attach to the comment, from task_file_upload or task_file_list.'),
  mimeType: z.enum(BODY_MIME_TYPES).optional().describe('Body format. Defaults to `text/x-markdown`.'),
  ref: taskScopeShape.ref,
} satisfies Record<keyof TaskScopedArgs<TaskCommentCreateArgs>, z.ZodType>;

export function registerTaskCommentCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_comment_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        "Create a comment on a task. Plain mentions add members to the task's CC list. Mentioned members also join the project if needed.",
      inputSchema,
      title: 'Create task comment',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskCommentCreate({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
