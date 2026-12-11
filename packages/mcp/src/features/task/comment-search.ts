import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskCommentSearchArgs } from '@dooray-sdk/core';
import { runTaskCommentSearch } from '@dooray-sdk/core';
import { COMMENT_SORTS } from '@dooray-sdk/core/constants';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import { commentCreatedSchema, pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import { MAX_ID_LIST_SIZE } from '@dooray-sdk/core/utils';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import { taskScopeShape } from '../../shared/scope';

type TaskCommentSearchToolArgs = { refs: string[] } & Omit<TaskCommentSearchArgs, 'taskIds'>;

const inputSchema = {
  all: z.boolean().optional().describe('Return all results, ignoring `page` and `size`. Defaults to false.'),
  created: commentCreatedSchema.describe(
    'Creation time. Use `today`, `thisweek`, `prev-Nd` (e.g. `prev-7d`), or an ISO 8601 range (`<start>~` or `<start>~<end>`). Explicit bounds are exclusive.',
  ),
  page: pageSchema,
  refs: z.array(taskScopeShape.ref).min(1).max(MAX_ID_LIST_SIZE).describe('1 to 100 task references to search.'),
  size: sizeSchema,
  sort: z
    .enum(COMMENT_SORTS)
    .optional()
    .describe('Creation order. Defaults to `-created` (newest first). Use `created` for oldest first.'),
} satisfies Record<keyof TaskCommentSearchToolArgs, z.ZodType>;

export function registerTaskCommentSearch(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_comment_search',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Search the specified tasks for comments created in the given period. The search skips unreadable tasks and system events. Each result includes `task.id`, `task.project.id`, and attachment metadata.',
      inputSchema,
      title: 'Search comments across tasks',
    },
    ({ refs, ...args }) =>
      runTool(() => {
        const taskIds = refs.map((ref) => resolveTaskId({ ref }).id);

        return runTaskCommentSearch({ api, args: { ...args, taskIds } });
      }),
  );
}
