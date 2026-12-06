import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiFileDownloadArgs } from '@dooray-sdk/core';
import { runWikiFileDownload } from '@dooray-sdk/core';
import { resolveWikiId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { WikiScopedArgs } from '../../shared/scope';
import { wikiScopeShape } from '../../shared/scope';

const inputSchema = {
  fileId: z.string().describe('Attachment file id — the `id` of an entry in `files` or `images`; from wiki_view.'),
  outputPath: z
    .string()
    .describe(
      "Absolute path on the server host, including the filename (e.g. `/tmp/spec.pdf`); the directory must already exist, and any existing file is overwritten. The attachment's original name is not applied automatically.",
    ),
  ref: wikiScopeShape.ref,
} satisfies Record<keyof WikiScopedArgs<WikiFileDownloadArgs>, z.ZodType>;

export function registerWikiFileDownload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_file_download',
    {
      annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Download a wiki page attachment to outputPath on the server host.',
      inputSchema,
      title: 'Download wiki page file',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiFileDownload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
