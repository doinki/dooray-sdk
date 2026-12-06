import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiFileUploadArgs } from '@dooray-sdk/core';
import { runWikiFileUpload } from '@dooray-sdk/core';
import { WIKI_FILE_TYPES } from '@dooray-sdk/core/constants';
import { resolveWikiId } from '@dooray-sdk/core/resolve';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import z from 'zod';

import { runTool } from '../../shared/result';
import type { WikiScopedArgs } from '../../shared/scope';
import { wikiScopeShape } from '../../shared/scope';

const inputSchema = {
  contentType: z
    .string()
    .optional()
    .describe('MIME type (default: inferred from the file extension, else application/octet-stream).'),
  filePath: z
    .string()
    .describe("Absolute path of the file on the server host; the attachment keeps this file's base name."),
  ref: wikiScopeShape.ref,
  type: z
    .enum(WIKI_FILE_TYPES)
    .optional()
    .describe(
      'File type — `general` for a regular attachment or `inline_image` for an image to embed in the page body (default: `general`).',
    ),
} satisfies Record<keyof WikiScopedArgs<WikiFileUploadArgs>, z.ZodType>;

export function registerWikiFileUpload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_file_upload',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Attach a file from the server host to an existing wiki page. To attach a file to a page that does not exist yet, use wiki_project_file_upload.',
      inputSchema,
      title: 'Upload wiki page file',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiFileUpload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
