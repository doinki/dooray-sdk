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
  body: z.string().optional().describe(`Replacement page content in Markdown. ${BODY_SYNTAX_HINT}`),
  cc: z
    .array(z.string())
    .optional()
    .describe('Replacement CC list. Use member IDs from member_search or `@me`. Pass `[]` to clear the list.'),
  ref: wikiScopeShape.ref,
  title: z.string().optional().describe('New page title.'),
} satisfies Record<keyof WikiScopedArgs<WikiUpdateArgs>, z.ZodType>;

export function registerWikiUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        'Update the title, body, or CC list of a wiki page. The tool reads the page first and resends those values for any omitted fields.',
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
