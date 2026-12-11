import type { DoorayApi } from '@dooray-sdk/client';
import type { MemberSearchArgs } from '@dooray-sdk/core';
import { runMemberSearch } from '@dooray-sdk/core';
import { pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  email: z.array(z.email()).optional().describe('Match any of these external email addresses exactly.'),
  exactUserCode: z.string().optional().describe('Match this user code exactly.'),
  name: z.string().optional().describe('Match display names containing this text, ignoring case.'),
  page: pageSchema,
  size: sizeSchema,
  ssoId: z.string().optional().describe('User ID from the identity provider, such as an employee number.'),
  userCode: z.string().optional().describe('Match user codes containing this text.'),
} satisfies Record<keyof MemberSearchArgs, z.ZodType>;

export function registerMemberSearch(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'member_search',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Search the tenant member directory by name, email address, user code, or SSO ID. Supply at least one filter. Results match all supplied filters.',
      inputSchema,
      title: 'Search members',
    },
    (args) => runTool(() => runMemberSearch({ api, args })),
  );
}
