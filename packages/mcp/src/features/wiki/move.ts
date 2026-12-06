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
      'Pass a sibling page ID from wiki_list to place the page after it, or the string `"0"` to place it first.',
    ),
  includeSubPages: z.boolean().optional().describe("Move the page's child pages along with it (default: true)."),
  parentId: z
    .string()
    .describe(
      "Destination parent page id, in the destination wiki when targetProjectId is passed; from wiki_list, or `home.pageId` from wiki_project_list for the wiki's home page.",
    ),
  ref: wikiScopeShape.ref,
  targetProjectId: z
    .string()
    .optional()
    .describe('For a move to another wiki, use its `project.id` from wiki_project_list.'),
} satisfies Record<keyof WikiScopedArgs<WikiMoveArgs>, z.ZodType>;

export function registerWikiMove(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_move',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        'Move or reorder a wiki page under `parentId`. To move it to another wiki, also pass `targetProjectId`.',
      inputSchema,
      title: 'Move wiki page',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiMove({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
