import type { MailAuth } from '@dooray-sdk/core/constants';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { registerMailList } from './list';
import { registerMailMailboxList } from './mailbox-list';
import { registerMailSend } from './send';
import { registerMailView } from './view';

export function registerMailTools(server: McpServer, auth: MailAuth): void {
  registerMailMailboxList(server, auth);
  registerMailList(server, auth);
  registerMailView(server, auth);
  registerMailSend(server, auth);
}
