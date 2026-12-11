import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiProjectFileDownloadArgs } from '@dooray-sdk/core';
import { runWikiProjectFileDownload } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { wikiIdRef } from '../../shared/scope';

const inputSchema = {
  attachFileId: z
    .string()
    .describe(
      'Use `attachFileId` from wiki_file_upload, wiki_project_file_upload, or a `files` or `images` entry in wiki_view.',
    ),
  outputPath: z
    .string()
    .describe(
      'Destination path on the server host, including the filename (such as `/tmp/report.pdf`). The directory must exist. The download overwrites an existing file.',
    ),
  ref: wikiIdRef,
} satisfies Record<keyof ProjectScopedArgs<WikiProjectFileDownloadArgs>, z.ZodType>;

export function registerWikiProjectFileDownload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_project_file_download',
    {
      annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Download a wiki file to the MCP server by its `attachFileId`. To download by page attachment ID, use wiki_file_download.',
      inputSchema,
      title: 'Download wiki file by attachment ID',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runWikiProjectFileDownload({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
