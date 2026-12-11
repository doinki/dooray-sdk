import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiCommentUpdateArgs } from '@dooray-sdk/core';
import { runWikiCommentUpdate } from '@dooray-sdk/core';
import { resolveWikiId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { BODY_SYNTAX_HINT } from '../../shared/body-syntax';
import { runTool } from '../../shared/result';
import type { WikiScopedArgs } from '../../shared/scope';
import { wikiScopeShape } from '../../shared/scope';

const inputSchema = {
  body: z.string().describe(`Replacement comment text in Markdown. ${BODY_SYNTAX_HINT}`),
  commentId: z.string().describe('ID of a comment on this page, from wiki_comment_list or wiki_comment_search.'),
  ref: wikiScopeShape.ref,
} satisfies Record<keyof WikiScopedArgs<WikiCommentUpdateArgs>, z.ZodType>;

export function registerWikiCommentUpdate(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_comment_update',
    {
      annotations: { destructiveHint: true, idempotentHint: true, openWorldHint: false, readOnlyHint: false },
      description:
        "Replace the body of a wiki page comment. Mentioning a member adds them to the page's CC list and, if needed, to the wiki.",
      inputSchema,
      title: 'Update wiki page comment',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiCommentUpdate({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
