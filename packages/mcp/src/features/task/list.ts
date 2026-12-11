import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskListArgs } from '@dooray-sdk/core';
import { runTaskList } from '@dooray-sdk/core';
import { SORT_OPTIONS, STATUS_CLASSES } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import { datePatternSchema, pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  assignee: z
    .array(z.string())
    .optional()
    .describe(
      'Assignee member IDs from member_search, or `@me`. Use `none` to return only unassigned tasks, even if other values are present.',
    ),
  author: z.array(z.string()).optional().describe('Author member IDs from member_search, or `@me`.'),
  authorEmail: z.string().optional().describe('Sender email address for tasks created from email.'),
  cc: z.array(z.string()).optional().describe('CC member IDs from member_search, or `@me`.'),
  created: datePatternSchema
    .optional()
    .describe(
      'Creation date. Use `today`, `thisweek`, a relative period such as `prev-7d` or `next-7d`, or two ISO 8601 timestamps separated by `~`.',
    ),
  due: datePatternSchema.optional().describe('Due date in the same format as `created`.'),
  milestone: z.array(z.string()).optional().describe('Filter by milestone IDs from project_milestone_list.'),
  number: z.coerce
    .number()
    .int()
    .positive()
    .optional()
    .describe('Task number within the project. For `ABC/123`, pass `123`.'),
  page: pageSchema,
  parent: z.string().optional().describe("Parent task ID. Returns that task's subtasks."),
  ref: projectScopeShape.ref,
  search: z
    .string()
    .optional()
    .describe('Match a single substring of the task title. Square brackets (`[` and `]`) are invalid.'),
  size: sizeSchema,
  sort: z
    .enum(SORT_OPTIONS)
    .optional()
    .describe('Sort by `due`, `updated`, or `created`. Prefix with `-` for descending order, as in `-updated`.'),
  status: z.array(z.string()).optional().describe('Filter by status IDs from project_status_list.'),
  statusClass: z
    .array(z.enum(STATUS_CLASSES))
    .optional()
    .describe(
      'Filter by workflow class. `backlog` means waiting, `registered` means to do, `working` means in progress, and `closed` means done.',
    ),
  tagIds: z.array(z.string()).optional().describe('Filter by tag IDs from project_tag_list.'),
  updated: datePatternSchema.optional().describe('Last update date in the same format as `created`.'),
} satisfies Record<keyof ProjectScopedArgs<TaskListArgs>, z.ZodType>;

export function registerTaskList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description: "List task summaries in one project. Use task_view to read a task's body.",
      inputSchema,
      title: 'List tasks in a project',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runTaskList({ api, args: { ...args, projectId } });
      }),
  );
}
