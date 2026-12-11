import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiProjectFileUploadArgs } from '@dooray-sdk/core';
import { runWikiProjectFileUpload } from '@dooray-sdk/core';
import { WIKI_FILE_TYPES } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { wikiIdRef } from '../../shared/scope';

const inputSchema = {
  contentType: z
    .string()
    .optional()
    .describe('File MIME type. Omit to infer it from the extension, with `application/octet-stream` as the fallback.'),
  filePath: z.string().describe('Path to the source file on the server host. The upload preserves the filename.'),
  ref: wikiIdRef,
  type: z
    .enum(WIKI_FILE_TYPES)
    .optional()
    .describe(
      'Use `general` for a regular attachment (default) or `inline_image` for an image to embed in the page body.',
    ),
} satisfies Record<keyof ProjectScopedArgs<WikiProjectFileUploadArgs>, z.ZodType>;

export function registerWikiProjectFileUpload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_project_file_upload',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Upload a file to the wiki for later attachment. To attach it to a new page, pass the returned `attachFileId` in `fileIds` to wiki_create.',
      inputSchema,
      title: 'Upload file to wiki',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runWikiProjectFileUpload({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
