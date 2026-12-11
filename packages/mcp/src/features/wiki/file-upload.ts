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
    .describe('File MIME type. Omit to infer it from the extension, with `application/octet-stream` as the fallback.'),
  filePath: z.string().describe('Path to the source file on the server host. The upload preserves the filename.'),
  ref: wikiScopeShape.ref,
  type: z
    .enum(WIKI_FILE_TYPES)
    .optional()
    .describe(
      'Use `general` for a regular attachment (default) or `inline_image` for an image to embed in the page body.',
    ),
} satisfies Record<keyof WikiScopedArgs<WikiFileUploadArgs>, z.ZodType>;

export function registerWikiFileUpload(server: McpServer, api: DoorayApi): void {
  server.registerTool(
    'wiki_file_upload',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: false, readOnlyHint: false },
      description:
        'Attach a file from the MCP server to an existing wiki page. The response includes the page attachment ID (`id`) and the wiki attachment ID (`attachFileId`).',
      inputSchema,
      title: 'Attach file to wiki page',
    },
    (args) =>
      runTool(() => {
        const { id, projectId } = resolveWikiId(args);

        return runWikiFileUpload({ api, args: { ...args, id, projectId } }).then((r) => r.data);
      }),
  );
}
