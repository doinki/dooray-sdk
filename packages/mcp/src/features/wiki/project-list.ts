import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiProjectListArgs } from '@dooray-sdk/core';
import { runWikiProjectList } from '@dooray-sdk/core';
import { pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  all: z.boolean().optional().describe('Return all results, ignoring `page` and `size`. Defaults to false.'),
  page: pageSchema,
  size: sizeSchema,
} satisfies Record<keyof WikiProjectListArgs, z.ZodType>;

export function registerWikiProjectList(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_project_list',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'List accessible wikis. Use the wiki `id` to list pages with wiki_list and `home.pageId` to read the home page with wiki_view. The owning project ID is `project.id`.',
      inputSchema,
      title: 'List accessible wikis',
    },
    (args) => runTool(() => runWikiProjectList({ api, args })),
  );
}
