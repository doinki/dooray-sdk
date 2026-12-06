import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiProjectFileDownloadArgs } from '@dooray-sdk/core';
import { runWikiProjectFileDownload } from '@dooray-sdk/core';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  attachFileId: z
    .string()
    .describe(
      "The file's `attachFileId`; from wiki_view (entries in `files` and `images`), wiki_file_upload, or wiki_project_file_upload.",
    ),
  outputPath: z
    .string()
    .describe(
      "Absolute path on the server host, including the filename (e.g. `/tmp/spec.pdf`); the directory must already exist, and any existing file is overwritten. The file's original name is not applied automatically.",
    ),
  ref: projectScopeShape.ref,
} satisfies Record<keyof ProjectScopedArgs<WikiProjectFileDownloadArgs>, z.ZodType>;

export function registerWikiProjectFileDownload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_project_file_download',
    {
      annotations: { destructiveHint: true, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        "Download a wiki file by its `attachFileId` to outputPath on the server host. To download by a page's attachment file id instead, use wiki_file_download.",
      inputSchema,
      title: 'Download wiki file',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runWikiProjectFileDownload({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
