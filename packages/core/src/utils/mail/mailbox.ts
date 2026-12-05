import type { FetchMessageObject, MessageEnvelopeObject } from 'imapflow';
import { ImapFlow } from 'imapflow';

import type { MailAuth } from '../../constants/mail';
import { IMAP_SERVER } from '../../constants/mail';
import { fromMailError } from '../../errors/mail';
import { formatMailRef } from '../../resolve/mail-ref';
import { mailUidSchema } from '../../schemas/mail';

export interface MailSummary extends Partial<MessageEnvelopeObject> {
  ref: string;
  seen: boolean;
  uid: number;
}

interface OpenMailbox {
  path: string;
  uidValidity: number;
}

export async function withImapClient<T>(auth: MailAuth, run: (client: ImapFlow) => Promise<T>): Promise<T> {
  try {
    await using client = new ImapFlow({ ...IMAP_SERVER, auth, logger: false });
    // Socket errors can arrive as EventEmitter events outside the awaited operation.
    client.on('error', () => client.close());
    await client.connect();

    // Wait for the operation before disposing the client, and catch its rejection here.
    return await run(client);
  } catch (error) {
    throw fromMailError(error, 'IMAP');
  }
}

export async function withReadOnlyMailbox<T>(
  auth: MailAuth,
  mailboxPath: string,
  run: (client: ImapFlow, mailbox: OpenMailbox) => Promise<T>,
): Promise<T> {
  return withImapClient(auth, async (client) => {
    const mailbox = await client.mailboxOpen(mailboxPath, { readOnly: true });
    const uidValidity = mailUidSchema.parse(Number(mailbox.uidValidity));
    return run(client, { path: mailbox.path, uidValidity });
  });
}

export function toMailSummary({ envelope, flags, uid }: FetchMessageObject, mailbox: OpenMailbox): MailSummary {
  return {
    ...envelope,
    ref: formatMailRef({ mailbox: mailbox.path, uid, uidValidity: mailbox.uidValidity }),
    seen: flags?.values().some((flag) => flag.toLowerCase() === '\\seen') ?? false,
    uid,
  };
}
