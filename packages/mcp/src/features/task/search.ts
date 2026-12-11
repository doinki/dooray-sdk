import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskSearchArgs } from '@dooray-sdk/core';
import { runTaskSearch } from '@dooray-sdk/core';
import { SORT_OPTIONS, STATUS_CLASSES } from '@dooray-sdk/core/constants';
import { datePatternSchema, pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import { MAX_ID_LIST_SIZE } from '@dooray-sdk/core/utils';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  assignee: z
    .array(z.string())
    .optional()
    .describe(
      'Assignee member IDs from member_search, or `@me`. Use `none` to return only unassigned tasks, even if other values are present.',
    ),
  author: z.array(z.string()).optional().describe('Author member IDs from member_search, or `@me`.'),
  cc: z.array(z.string()).optional().describe('CC member IDs from member_search, or `@me`.'),
  created: datePatternSchema
    .optional()
    .describe(
      'Creation date. Use `today`, `thisweek`, a relative period such as `prev-7d` or `next-7d`, or two ISO 8601 timestamps separated by `~`.',
    ),
  due: datePatternSchema.optional().describe('Due date in the same format as `created`.'),
  page: pageSchema,
  projectIds: z
    .array(z.string().regex(/^\d{19}$/, 'Must be a 19-digit project ID from project_list.'))
    .min(1)
    .max(MAX_ID_LIST_SIZE)
    .optional()
    .describe(
      'Project IDs from project_list. Pass 1 to 100 IDs as 19-digit strings. The search skips unknown projects and projects the caller does not belong to.',
    ),
  search: z
    .string()
    .optional()
    .describe(
      'Space-separated words to match in the title. All words must match, in any order. Matching ignores case and accepts partial words. A task number such as `ABC/123` also returns the numbered task. The query cannot contain `&`, `[`, or `]`.',
    ),
  size: sizeSchema,
  sort: z
    .enum(SORT_OPTIONS)
    .optional()
    .describe('Sort by `due`, `updated`, or `created`. Prefix with `-` for descending order, as in `-updated`.'),
  statusClass: z
    .array(z.enum(STATUS_CLASSES))
    .optional()
    .describe(
      'Filter by workflow class. `backlog` means waiting, `registered` means to do, `working` means in progress, and `closed` means done.',
    ),
  updated: datePatternSchema
    .optional()
    .describe('Last update date in the same format as `created`. Use only with `projectIds`.'),
} satisfies Record<keyof TaskSearchArgs, z.ZodType>;

export function registerTaskSearch(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_search',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Use `projectIds` to list tasks in selected projects or `search` to match titles across all projects the caller belongs to. Choose exactly one. Each task summary includes `project.id`. Use task_list for tasks the caller can access through assignment or CC alone.',
      inputSchema,
      title: 'Search tasks across projects',
    },
    (args) => runTool(() => runTaskSearch({ api, args })),
  );
}
