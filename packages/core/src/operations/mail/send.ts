import { createTransport } from 'nodemailer';

import type { MailAuth } from '../../constants/mail';
import { SMTP_SERVER } from '../../constants/mail';
import { fromMailError } from '../../errors/mail';

export interface MailSendArgs {
  cc?: string[];
  subject: string;
  text: string;
  to: string[];
}

interface MailSendContext {
  args: MailSendArgs;
  auth: MailAuth;
  signal?: AbortSignal;
}

export async function runMailSend({ args, auth, signal }: MailSendContext) {
  // Named fields only: nodemailer also acts on keys such as `attachments`, `envelope` and `raw`.
  const { cc, subject, text, to } = args;
  // Even `text` may be a `{ path }` or `{ href }` object, which nodemailer would read into the message.
  const transport = createTransport({ ...SMTP_SERVER, auth, disableFileAccess: true, disableUrlAccess: true });

  try {
    const { accepted, messageId, rejected } = await transport.sendMail({
      cc,
      from: auth.user,
      signal,
      subject,
      text,
      to,
    });

    return { data: { accepted, messageId, rejected } };
  } catch (error) {
    throw fromMailError(error, 'SMTP');
  }
}
