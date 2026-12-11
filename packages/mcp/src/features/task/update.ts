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
      'Assignee member IDs from member_search, or `@me`. Replaces `users.to`, including any group or email recipients.',
    ),
  body: z.string().optional().describe(`Replacement body. Use \`mimeType\` to change its format. ${BODY_SYNTAX_HINT}`),
  cc: z
    .array(z.string())
    .optional()
    .describe(
      'CC member IDs from member_search, or `@me`. Replaces `users.cc`, including any group or email recipients.',
    ),
  dueDate: z
    .string()
    .nullable()
    .optional()
    .describe(
      'ISO 8601 due date and time with a UTC offset, such as `2026-06-20T18:00:00+09:00`. Pass `null` to clear it.',
    ),
  milestoneId: z.string().optional().describe('Milestone ID from project_milestone_list.'),
  mimeType: z
    .enum(BODY_MIME_TYPES)
    .optional()
    .describe(
      'Body format. Defaults to the current format, which can be HTML or plain text. Use `text/x-markdown` for Markdown.',
    ),
  priority: z.enum(TASK_PRIORITIES).optional().describe('New task priority.'),
  ref: taskScopeShape.ref,
  tagIds: z
    .array(z.string())
    .optional()
    .describe('Replacement tag IDs from project_tag_list. Include at least one tag from each mandatory tag group.'),
  title: z.string().optional().describe('New task title.'),
  version: z
    .number()
    .optional()
    .describe(
      'Expected task version. A mismatch rejects the update with HTTP 400. Task reads omit the version, so supply it only if known.',
    ),
} satisfies Record<keyof TaskScopedArgs<TaskUpdateArgs>, z.ZodType>;

export function registerTaskUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'task_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Update a task's title, body, recipients, due date, priority, milestone, or tags. Each supplied list replaces the entire list. The tool writes back the values it read for omitted fields, so concurrent edits can be overwritten.",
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
