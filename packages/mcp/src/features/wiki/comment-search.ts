import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiCommentSearchArgs } from '@dooray-sdk/core';
import { runWikiCommentSearch } from '@dooray-sdk/core';
import { COMMENT_SORTS } from '@dooray-sdk/core/constants';
import { resolveWikiId } from '@dooray-sdk/core/resolve';
import { commentCreatedSchema, pageSchema, sizeSchema } from '@dooray-sdk/core/schemas';
import { MAX_ID_LIST_SIZE } from '@dooray-sdk/core/utils';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';
import { wikiScopeShape } from '../../shared/scope';

type WikiCommentSearchToolArgs = { refs: string[] } & Omit<WikiCommentSearchArgs, 'pageIds'>;

const inputSchema = {
  all: z.boolean().optional().describe('Return all results, ignoring `page` and `size`. Defaults to false.'),
  created: commentCreatedSchema.describe(
    "Use `today`, `thisweek`, or `prev-Nd` (previous N days, e.g. `prev-7d`) in the caller's time zone. For exact times, use `<start>~` or `<start>~<end>` with ISO 8601 timestamps (e.g. `2026-06-01T00:00:00+09:00~`). Range bounds are exclusive.",
  ),
  page: pageSchema,
  refs: z
    .array(wikiScopeShape.ref)
    .min(1)
    .max(MAX_ID_LIST_SIZE)
    .describe('Wiki pages to search. Supply 1 to 100 references.'),
  size: sizeSchema,
  sort: z
    .enum(COMMENT_SORTS)
    .optional()
    .describe('Use `-created` for newest first (default) or `created` for oldest first.'),
} satisfies Record<keyof WikiCommentSearchToolArgs, z.ZodType>;

export function registerWikiCommentSearch(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_comment_search',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        "Find comments by creation time across wiki pages. Results form one list, with page, wiki, and project IDs in each comment's `page` field. The search skips unreadable pages without an error.",
      inputSchema,
      title: 'Search comments across wiki pages',
    },
    ({ refs, ...args }) =>
      runTool(() => {
        const pageIds = refs.map((ref) => resolveWikiId({ ref }).id);

        return runWikiCommentSearch({ api, args: { ...args, pageIds } });
      }),
  );
}
