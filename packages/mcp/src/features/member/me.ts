import type { DoorayApi } from '@dooray-sdk/client';
import { runMemberMe } from '@dooray-sdk/core';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { runTool } from '../../shared/result';

export function registerMemberMe(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'member_me',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        "Get the caller's profile, including their member ID (`id`), default organization ID (`defaultOrganization.id`), locale, and time zone.",
      title: "View caller's profile",
    },
    () => runTool(() => runMemberMe({ api }).then((r) => r.data)),
  );
}
