import type { MailListArgs } from '@dooray-sdk/core';
import { runMailList } from '@dooray-sdk/core';
import type { MailAuth } from '@dooray-sdk/core/constants';
import { mailUidSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  before: mailUidSchema
    .optional()
    .describe('Cursor: only return messages with a UID below this value. Pass nextCursor from the previous call.'),
  from: z.string().min(1).optional().describe('Only messages whose From header contains this text.'),
  mailbox: z.string().min(1).optional().describe('Mailbox path from mail_mailbox_list. Defaults to INBOX.'),
  since: z.iso.date().optional().describe('Only messages received on or after this date (YYYY-MM-DD).'),
  size: sizeSchema,
  subject: z.string().min(1).optional().describe('Only messages whose subject contains this text.'),
  unseen: z.boolean().optional().describe('Only unread messages.'),
} satisfies Record<keyof MailListArgs, z.ZodType>;

export function registerMailList(server: McpServer, auth: MailAuth): void {
  server.registerTool(
    'mail_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'List message headers in a mailbox, newest first, optionally filtered by unseen, from, subject or since. Pass nextCursor as before to fetch older messages. Open one with mail_view by its ref. Find mailboxes other than INBOX with mail_mailbox_list.',
      inputSchema,
      title: 'List mail',
    },
    (args) => runTool(() => runMailList({ args, auth })),
  );
}
