import type { DoorayApi } from '@dooray-sdk/client';
import type { EmailCreateArgs } from '@dooray-sdk/core';
import { runProjectEmailCreate } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  email: z
    .email('Must be a valid email address.')
    .describe(
      'Email address on a tenant mail domain, such as `support@acme.dooray.com`. The part before `@` must be unused across the tenant.',
    ),
  name: z.string().describe('Display name for the email address.'),
  ref: projectScopeShape.ref,
} satisfies Record<keyof ProjectScopedArgs<EmailCreateArgs>, z.ZodType>;

export function registerProjectEmailCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_email_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: true, readOnlyHint: false },
      description:
        'Register an inbound address for creating project tasks by email. Save the returned address ID for project_email_view.',
      inputSchema,
      title: 'Register project email address',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectEmailCreate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
