import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskCreateArgs } from '@dooray-sdk/core';
import { runTaskCreate } from '@dooray-sdk/core';
import { BODY_MIME_TYPES, TASK_PRIORITIES } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { BODY_SYNTAX_HINT } from '../../shared/body-syntax';
import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  assignees: z
    .array(z.string())
    .optional()
    .describe(
      'Member IDs from member_search or project_member_list, or `@me`. Omitting `assignees` or passing `[]` assigns the task to the caller.',
    ),
  body: z
    .string()
    .optional()
    .describe(`Task body — Markdown unless mimeType is \`text/html\` (default: empty). ${BODY_SYNTAX_HINT}`),
  cc: z.array(z.string()).optional().describe('CC member ids or `@me`.'),
  dueDate: z
    .string()
    .optional()
    .describe('Due date — an ISO 8601 date-time with timezone offset (e.g. `2026-06-20T18:00:00+09:00`).'),
  milestoneId: z.string().optional().describe('Milestone id; from project_milestone_list.'),
  mimeType: z.enum(BODY_MIME_TYPES).optional().describe('Body content type (default: `text/x-markdown`).'),
  parentId: z.string().optional().describe('Parent task id to create this task under as a subtask; from task_list.'),
  priority: z.enum(TASK_PRIORITIES).optional().describe('Task priority.'),
  ref: projectScopeShape.ref,
  tagIds: z.array(z.string()).optional().describe('Tag ids; from project_tag_list.'),
  title: z.string().trim().describe('Task title.'),
} satisfies Record<keyof ProjectScopedArgs<TaskCreateArgs>, z.ZodType>;

export function registerTaskCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Create a task in a project. Include any required tags from project_tag_list.',
      inputSchema,
      title: 'Create task',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runTaskCreate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
