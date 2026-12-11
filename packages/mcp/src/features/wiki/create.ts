import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiCreateArgs } from '@dooray-sdk/core';
import { runWikiCreate } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { BODY_SYNTAX_HINT } from '../../shared/body-syntax';
import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { wikiIdRef } from '../../shared/scope';

const inputSchema = {
  body: z.string().describe(`Page content in Markdown. ${BODY_SYNTAX_HINT}`),
  cc: z.array(z.string()).optional().describe('CC member IDs from member_search, or `@me`.'),
  fileIds: z
    .array(z.string())
    .optional()
    .describe('For each file to attach, supply its `attachFileId` from wiki_project_file_upload.'),
  parentId: z
    .string()
    .describe(
      'Parent page ID from wiki_list. To create a child of the home page, use `home.pageId` from wiki_project_list.',
    ),
  ref: wikiIdRef,
  title: z.string().describe('Page title.'),
} satisfies Record<keyof ProjectScopedArgs<WikiCreateArgs>, z.ZodType>;

export function registerWikiCreate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_create',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Create a child page under the specified wiki page and return the new page ID.',
      inputSchema,
      title: 'Create wiki page',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runWikiCreate({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
