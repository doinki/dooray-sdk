import type { MailSendArgs } from '@dooray-sdk/core';
import { runMailSend } from '@dooray-sdk/core';
import type { MailAuth } from '@dooray-sdk/core/constants';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

import { runTool } from '../../shared/result';

const inputSchema = {
  cc: z.array(z.email()).optional().describe('Email addresses to copy.'),
  subject: z
    .string()
    .regex(/^[^\r\n]*$/u)
    .describe('Single-line message subject.'),
  text: z.string().describe('Plain-text message body.'),
  to: z.array(z.email()).min(1).describe('One or more primary recipient email addresses.'),
} satisfies Record<keyof MailSendArgs, z.ZodType>;

export function registerMailSend(server: McpServer, auth: MailAuth): void {
  server.registerTool(
    'mail_send',
    {
      annotations: { destructiveHint: false, idempotentHint: false, openWorldHint: true, readOnlyHint: false },
      description:
        'Send a plain-text email to one or more recipients with optional CC recipients. Returns the message ID and recipients accepted or rejected by SMTP.',
      inputSchema,
      title: 'Send mail',
    },
    (args, { signal }) => runTool(() => runMailSend({ args, auth, signal }).then((r) => r.data)),
  );
}
