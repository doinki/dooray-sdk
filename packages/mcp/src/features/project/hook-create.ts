import type { DoorayApi } from '@dooray-sdk/client';
import type { HookCreateArgs } from '@dooray-sdk/core';
import { runProjectHookCreate } from '@dooray-sdk/core';
import { PROJECT_HOOK_EVENTS } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  embedInlineImages: z
    .boolean()
    .default(false)
    .describe(
      'Embed inline images as base64 data in bodies sent by task webhooks. Applies to the same events as `includeBody`. Defaults to false.',
    ),
  events: z
    .array(z.enum(PROJECT_HOOK_EVENTS))
    .describe(
      'Select one or more events of the same kind. Task events start with `post`, including `postWorkflowChanged` for status and `postUserChanged` for assignees or CCs. Project events cover changes to the project name, membership, archive state, or Drive or wiki availability.',
    ),
  includeBody: z
    .boolean()
    .default(false)
    .describe(
      'For task webhooks, include the task or comment body in `postCreated`, `postBodyChanged`, `postCommentCreated`, and `postCommentUpdated` payloads. Defaults to false.',
    ),
  ref: projectScopeShape.ref,
  url: z.url().describe('HTTP or HTTPS endpoint that receives event notifications from Dooray via POST.'),
} satisfies Record<keyof ProjectScopedArgs<HookCreateArgs>, z.ZodType>;

export function registerProjectHookCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_hook_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: true, readOnlyHint: false },
      description:
        'Register an outbound webhook for one project. To receive both task and project events, create one webhook for each kind. Requires project administrator access. Use the returned ID and type to look up or delete the webhook through the REST API.',
      inputSchema,
      title: 'Create task or project webhook',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectHookCreate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
