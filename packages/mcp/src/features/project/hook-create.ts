import type { DoorayApi } from '@dooray-sdk/client';
import type { HookCreateArgs } from '@dooray-sdk/core';
import { runProjectHookCreate } from '@dooray-sdk/core';
import { PROJECT_HOOK_EVENTS, PROJECT_HOOK_TYPES } from '@dooray-sdk/core/constants';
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
      "Send the body's inline images as base64 data instead of URLs; applies to the same events as includeBody (default: false).",
    ),
  events: z
    .array(z.enum(PROJECT_HOOK_EVENTS))
    .describe(
      'Events to subscribe to, all from the family chosen by type. Task events are the `post*` values, among them `postWorkflowChanged` (status change), `postUserChanged` (assignee or CC change), and `postSubjectChanged` (title change). Project events are `codeChanged`, `memberChanged`, and `stateChanged`.',
    ),
  includeBody: z
    .boolean()
    .default(false)
    .describe(
      'Include the task or comment body in the payload; applies only to `postCreated`, `postBodyChanged`, `postCommentCreated`, and `postCommentUpdated` (default: false).',
    ),
  ref: projectScopeShape.ref,
  type: z
    .enum(PROJECT_HOOK_TYPES)
    .optional()
    .describe('Event family that every entry in events must belong to (default: `task`).'),
  url: z.url().describe('Endpoint URL Dooray POSTs events to; a valid http(s) URL.'),
} satisfies Record<keyof ProjectScopedArgs<HookCreateArgs>, z.ZodType>;

export function registerProjectHookCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'project_hook_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: true, readOnlyHint: false },
      description:
        'Register an outbound webhook for a project so Dooray POSTs the chosen events to url. Webhooks cannot be listed or deleted through this server.',
      inputSchema,
      title: 'Create project webhook',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runProjectHookCreate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
