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
  fileId: z.string().describe('Page attachment ID from wiki_view (`files[].id` or `images[].id`).'),
  outputPath: z
    .string()
    .describe(
      'Destination path on the server host, including the filename (such as `/tmp/report.pdf`). The directory must exist. The download overwrites an existing file.',
    ),
  ref: wikiScopeShape.ref,
} satisfies Record<keyof WikiScopedArgs<WikiFileDownloadArgs>, z.ZodType>;

export function registerWikiFileDownload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_file_download',
    {
      annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description: 'Save a wiki page attachment or inline image to a file on the MCP server.',
      inputSchema,
      title: 'Download wiki page attachment',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiFileDownload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
