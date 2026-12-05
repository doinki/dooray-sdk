import { runMailMailboxList } from '@dooray-sdk/core';
import type { MailAuth } from '@dooray-sdk/core/constants';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { runTool } from '../../shared/result';

export function registerMailMailboxList(server: McpServer, auth: MailAuth): void {
  server.registerTool(
    'mail_mailbox_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'List the mailboxes of the mail account, each with its path and, for a system mailbox, its special-use role (such as \\Sent or \\Trash). Pass a path to mail_list as mailbox; paths are case-sensitive.',
      title: 'List mailboxes',
    },
    () => runTool(() => runMailMailboxList({ auth }).then((r) => r.data)),
  );
}
