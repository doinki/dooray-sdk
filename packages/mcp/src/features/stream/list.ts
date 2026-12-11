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
      'Must be a Unix timestamp in nanoseconds as a 19-digit string. To continue, use the previous `cursor` unchanged.',
    )
    .optional()
    .describe(
      'Pass the previous `cursor` unchanged or supply a cutoff as a 19-digit Unix timestamp in nanoseconds. Omit to start with the newest activity.',
    ),
  read: z
    .boolean()
    .optional()
    .describe(
      'To find unread activity, omit this filter and select items whose payload has `read` set to false. Mail and project activity have no read state. Setting this filter to true returns read items only. Setting it to false includes mail, omits project activity, and can miss unread tasks and wiki activity.',
    ),
  size: z.coerce
    .number()
    .int()
    .positive()
    .max(200)
    .default(20)
    .describe(
      'Maximum items per page, up to 200. Defaults to 20. If a page ends partway through a second, the next page may skip other items from that second.',
    ),
} satisfies Record<keyof StreamListArgs, z.ZodType>;

export function registerStreamList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'stream_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description: [
        "List the caller's activity from the past two weeks, newest first. Continue paging until `cursor` is `null`, even if `data` is empty.",
        "Each item's `type` value names its payload field. Types include `mail`, `post` (task), `event` (task comment or change), `schedule` (calendar event), `page` (wiki page), `pageComment`, `fileEvent` (Drive file activity), and `project`.",
        'Wiki pages and tasks include their bodies. Mail previews contain up to 200 characters. Task bodies may be empty or stale after a write. For the current body, pass `post.id` or `event.postId` to task_view as `ref`.',
        'For task activity, `event.type` is `comment` for a comment or `event` for a change. Change details are encoded as JSON in `event.body.content`.',
      ].join('\n\n'),
      inputSchema,
      title: 'List recent activity',
    },
    (args) => runTool(() => runStreamList({ api, args })),
  );
}
