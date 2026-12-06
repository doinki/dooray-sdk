import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiUpdateArgs } from '@dooray-sdk/core';
import { runWikiUpdate } from '@dooray-sdk/core';
import { resolveWikiId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { BODY_SYNTAX_HINT } from '../../shared/body-syntax';
import { runTool } from '../../shared/result';
import type { WikiScopedArgs } from '../../shared/scope';
import { wikiScopeShape } from '../../shared/scope';

const inputSchema = {
  body: z.string().optional().describe(`New page body in Markdown. ${BODY_SYNTAX_HINT}`),
  cc: z.array(z.string()).optional().describe('Replacement list of CC member IDs or `@me`. Pass `[]` to clear it.'),
  ref: wikiScopeShape.ref,
  title: z.string().optional().describe('New page title.'),
} satisfies Record<keyof WikiScopedArgs<WikiUpdateArgs>, z.ZodType>;

export function registerWikiUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Edit a wiki page's title, body, or CC list. Omitted fields keep the values read at the start of the update.",
      inputSchema,
      title: 'Update wiki page',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiUpdate({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
