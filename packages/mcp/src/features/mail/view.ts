import type { MailViewArgs } from '@dooray-sdk/core';
import { runMailView } from '@dooray-sdk/core';
import type { MailAuth } from '@dooray-sdk/core/constants';
import { MAIL_BODY_FORMATS } from '@dooray-sdk/core/constants';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  format: z
    .enum(MAIL_BODY_FORMATS)
    .optional()
    .describe(
      'Body format. markdown converts an HTML body to Markdown. html returns the HTML source instead, which is several times larger; use it only when the Markdown lacks something you need. Defaults to markdown.',
    ),
  ref: z.string().min(1).describe('Message ref from mail_list.'),
} satisfies Record<keyof MailViewArgs, z.ZodType>;

export function registerMailView(server: McpServer, auth: MailAuth): void {
  server.registerTool(
    'mail_view',
    {
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false, readOnlyHint: true },
      description:
        'Read a message by its ref from mail_list: headers, a body preview (plain text preferred, an HTML-only body converted to Markdown) and attachment metadata. format "html" returns the HTML source instead. body.truncated indicates a potentially incomplete preview. Preserves the read flag.',
      inputSchema,
      title: 'View mail',
    },
    (args) => runTool(() => runMailView({ args, auth }).then((r) => r.data)),
  );
}
