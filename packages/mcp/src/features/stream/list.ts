import type { DoorayApi } from '@dooray-sdk/client';
import type { StreamListArgs } from '@dooray-sdk/core';
import { runStreamList } from '@dooray-sdk/core';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  before: z
    .string()
    .regex(
      /^\d{19}$/,
      'Use a 19-digit string containing a Unix timestamp in nanoseconds. For the next page, copy the returned `cursor`.',
    )
    .optional()
    .describe(
      'Omit to start with the newest activity. For a custom cutoff, pass a 19-digit string containing a Unix timestamp in nanoseconds.',
    ),
  read: z
    .boolean()
    .optional()
    .describe(
      'To find unread activity, omit this filter and keep only items with `read: false` in their payload, such as `post.read === false`. Mail and project items have no read state. `true` returns only read items. `false` includes mail, omits project activity, and can miss unread tasks and wiki items.',
    ),
  size: z.coerce
    .number()
    .int()
    .positive()
    .max(200)
    .default(20)
    .describe(
      'Maximum items per page. If a page ends within a group of items from the same second, the next page may skip the rest of that group.',
    ),
} satisfies Record<keyof StreamListArgs, z.ZodType>;

export function registerStreamList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'stream_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description: [
        "List one page of the caller's Dooray activity from the past two weeks, newest first.",
        'Returns `{ data, cursor }`. Pass `cursor` unchanged as `before` for the next page, even when `data` is empty. Stop when `cursor` is `null`.',
        'Each item in `data` has a `type` and a matching payload key. The types are `mail`, `post` (task), `event` (task comment or change), `schedule` (calendar event), `page` (wiki page), `pageComment` (wiki page comment), `fileEvent` (Drive file activity), and `project`.',
        '`post` and `page` include full bodies. `mail` contains up to 200 characters of preview text. Task bodies in the feed may be empty or stale just after creation or editing. For the current body, call `task_view` with `ref` set to `post.id` for a task or `event.postId` for a comment or change.',
        '`event.type` distinguishes comments (`comment`) from task changes (`event`). For changes, `event.body.content` contains a JSON string with the details.',
      ].join('\n\n'),
      inputSchema,
      title: 'List recent activity',
    },
    (args) => runTool(() => runStreamList({ api, args })),
  );
}
