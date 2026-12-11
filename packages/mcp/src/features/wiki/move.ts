import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiMoveArgs } from '@dooray-sdk/core';
import { runWikiMove } from '@dooray-sdk/core';
import { resolveWikiId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { WikiScopedArgs } from '../../shared/scope';
import { wikiScopeShape } from '../../shared/scope';

const inputSchema = {
  beforeId: z
    .string()
    .optional()
    .describe(
      'ID of the sibling the moved page should immediately follow, from wiki_list. Use `"0"` to place the moved page first.',
    ),
  includeSubPages: z.boolean().optional().describe('Move child pages with the page. Defaults to true.'),
  parentId: z
    .string()
    .describe(
      'Parent page ID in the destination wiki. Use a page ID from wiki_list or `home.pageId` from wiki_project_list.',
    ),
  ref: wikiScopeShape.ref,
  targetProjectId: z
    .string()
    .optional()
    .describe('Destination wiki ID (`id` from wiki_project_list). Omit to move within the current wiki.'),
} satisfies Record<keyof WikiScopedArgs<WikiMoveArgs>, z.ZodType>;

export function registerWikiMove(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_move',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: 'Reorder a wiki page among its siblings or move it under a parent in the same or another wiki.',
      inputSchema,
      title: 'Move or reorder wiki page',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiMove({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
