import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiListArgs } from '@dooray-sdk/core';
import { runWikiList } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { wikiIdRef } from '../../shared/scope';

const inputSchema = {
  parentId: z.string().optional().describe('Parent page ID from wiki_list. Omit to list top-level pages.'),
  ref: wikiIdRef,
} satisfies Record<keyof ProjectScopedArgs<WikiListArgs>, z.ZodType>;

export function registerWikiList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description: 'List page summaries at one level of a wiki. Use wiki_view to read a page body.',
      inputSchema,
      title: 'List wiki pages',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runWikiList({ api, args: { ...args, projectId } });
      }),
  );
}
