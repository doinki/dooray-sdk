import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectMemberAddArgs } from '@dooray-sdk/core';
import { runProjectMemberAdd } from '@dooray-sdk/core';
import { ASSIGNABLE_ROLES } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  id: z
    .string()
    .describe("Organization member ID from member_search. The member must belong to the project's organization."),
  ref: projectScopeShape.ref,
  role: z.enum(ASSIGNABLE_ROLES).describe('Project role to grant.'),
} satisfies Record<keyof ProjectScopedArgs<ProjectMemberAddArgs>, z.ZodType>;

export function registerProjectMemberAdd(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_member_add',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        'Add an organization member to the project with the specified role. The result contains the role and sets `organizationMemberId` to `null`. Use the supplied member ID with project_member_view to confirm membership.',
      inputSchema,
      title: 'Add project member',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectMemberAdd({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
