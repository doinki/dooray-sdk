import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiFileDeleteArgs } from '@dooray-sdk/core';
import { runWikiFileDelete } from '@dooray-sdk/core';
import { resolveWikiId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { WikiScopedArgs } from '../../shared/scope';
import { wikiScopeShape } from '../../shared/scope';

const inputSchema = {
  fileId: z.string().describe('Page attachment ID from wiki_view (`files[].id` or `images[].id`).'),
  ref: wikiScopeShape.ref,
} satisfies Record<keyof WikiScopedArgs<WikiFileDeleteArgs>, z.ZodType>;

export function registerWikiFileDelete(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_file_delete',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description: 'Delete an attached file or inline image from a wiki page.',
      inputSchema,
      title: 'Delete wiki page attachment',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiFileDelete({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
