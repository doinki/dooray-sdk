import type { DoorayApi } from '@dooray-sdk/client';
import type { MemberViewArgs } from '@dooray-sdk/core';
import { runMemberView } from '@dooray-sdk/core';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  id: z.string().describe('Member ID from member_search (`id`) or project_member_list (`organizationMemberId`).'),
} satisfies Record<keyof MemberViewArgs, z.ZodType>;

export function registerMemberView(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'member_view',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        "Get a tenant member's profile by ID, including their email address, user code, and default organization.",
      inputSchema,
      title: 'View member profile',
    },
    (args) => runTool(() => runMemberView({ api, args }).then((r) => r.data)),
  );
}
