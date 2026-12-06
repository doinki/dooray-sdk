import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiProjectFileUploadArgs } from '@dooray-sdk/core';
import { runWikiProjectFileUpload } from '@dooray-sdk/core';
import { WIKI_FILE_TYPES } from '@dooray-sdk/core/constants';
import { resolveProjectId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { ProjectScopedArgs } from '../../shared/scope';
import { projectScopeShape } from '../../shared/scope';

const inputSchema = {
  contentType: z
    .string()
    .optional()
    .describe('MIME type (default: inferred from the file extension, else application/octet-stream).'),
  filePath: z
    .string()
    .describe("Absolute path of the file on the server host; the uploaded file keeps this file's base name."),
  ref: projectScopeShape.ref,
  type: z
    .enum(WIKI_FILE_TYPES)
    .optional()
    .describe(
      'File type — `general` for a regular attachment or `inline_image` for an image to embed in the page body (default: `general`).',
    ),
} satisfies Record<keyof ProjectScopedArgs<WikiProjectFileUploadArgs>, z.ZodType>;

export function registerWikiProjectFileUpload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_project_file_upload',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        "Upload a file from the server host to a wiki without attaching it to a page. Pass the returned `attachFileId` in wiki_create's fileIds to attach it to the new page; to attach a file to an existing page, use wiki_file_upload.",
      inputSchema,
      title: 'Upload wiki file',
    },
    (args) =>
      runTool(async () => {
        const projectId = await resolveProjectId({ api, ref: args.ref });

        return runWikiProjectFileUpload({ api, args: { ...args, projectId } }).then((r) => r.data);
      }),
  );
}
