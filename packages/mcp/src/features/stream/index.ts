import type { DoorayApi } from '@dooray-sdk/client';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { registerStreamList } from './list';

export function registerStreamTools(server: McpServer, api: DoorayApi): void {
  registerStreamList(server, api);
}
