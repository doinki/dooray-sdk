import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskUpdateArgs } from '@dooray-sdk/core';
import { runTaskUpdate } from '@dooray-sdk/core';
import { BODY_MIME_TYPES, TASK_PRIORITIES } from '@dooray-sdk/core/constants';
import { resolveTaskId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { BODY_SYNTAX_HINT } from '../../shared/body-syntax';
import { runTool } from '../../shared/result';
import type { TaskScopedArgs } from '../../shared/scope';
import { taskScopeShape } from '../../shared/scope';

const inputSchema = {
  assignees: z
    .array(z.string())
    .optional()
    .describe(
      'Member IDs from member_search or project_member_list, or `@me`. Replaces `users.to` in task_view, removing any `group` or `emailUser` entries.',
    ),
  body: z.string().optional().describe(`New task body in the selected format. ${BODY_SYNTAX_HINT}`),
  cc: z
    .array(z.string())
    .optional()
    .describe('CC member IDs or `@me`. Replaces `users.cc` in task_view, removing any `group` or `emailUser` entries.'),
  dueDate: z
    .string()
    .nullable()
    .optional()
    .describe(
      'ISO 8601 due date and time with a timezone offset (e.g. `2026-06-20T18:00:00+09:00`). Pass null to clear it.',
    ),
  milestoneId: z.string().optional().describe('Milestone ID from project_milestone_list.'),
  mimeType: z
    .enum(BODY_MIME_TYPES)
    .optional()
    .describe(
      'Omit to keep the existing body format, which may be HTML or plain text. To render Markdown, pass `text/x-markdown` with `body`.',
    ),
  priority: z.enum(TASK_PRIORITIES).optional().describe('New task priority.'),
  ref: taskScopeShape.ref,
  tagIds: z
    .array(z.string())
    .optional()
    .describe('Replacement list of tag IDs from project_tag_list. Include any tags required by the project.'),
  title: z.string().optional().describe('New task title.'),
  version: z
    .number()
    .optional()
    .describe(
      'Must match the current task version. No tool returns this value. Omitting it skips the version check, so concurrent edits can be overwritten.',
    ),
} satisfies Record<keyof TaskScopedArgs<TaskUpdateArgs>, z.ZodType>;

export function registerTaskUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Edit a task's title, body, recipients, due date, priority, milestone, or tags. Omitted fields keep the values read at the start of the update. Each supplied list replaces the entire list. Use task_set_status to change status, task_move to change project, or task_set_parent to change parent.",
      inputSchema,
      title: 'Update task',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveTaskId(args);

        return runTaskUpdate({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
