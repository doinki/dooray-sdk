import type { MailAuth, MailBodyFormat } from '../../constants/mail';
import { DoorayError } from '../../errors/surface';
import { parseMailRef } from '../../resolve/mail-ref';
import { readBodyPreview } from '../../utils/mail/body-preview';
import { toMailSummary, withReadOnlyMailbox } from '../../utils/mail/mailbox';

export interface MailViewArgs {
  format?: MailBodyFormat;
  ref: string;
}

interface MailViewContext {
  args: MailViewArgs;
  auth: MailAuth;
}

const RELIST_HINT = 'List the mailbox again.';

export async function runMailView({ args, auth }: MailViewContext) {
  const { format = 'markdown', ref } = args;
  const { mailbox: mailboxPath, uid, uidValidity } = parseMailRef(ref);

  return withReadOnlyMailbox(auth, mailboxPath, async (client, mailbox) => {
    if (mailbox.uidValidity !== uidValidity) {
      throw new DoorayError({ code: 'validation', hint: RELIST_HINT, message: 'Mailbox UID validity changed.' });
    }

    const message = await client.fetchOne(uid, { bodyStructure: true, envelope: true, flags: true }, { uid: true });
    if (!message) throw new DoorayError({ code: 'validation', hint: RELIST_HINT, message: 'Message not found.' });

    // A plain Error maps a missing body structure to an IMAP failure.
    if (!message.bodyStructure) throw new Error('Missing IMAP body structure.');

    const preview = await readBodyPreview(client, uid, message.bodyStructure, format);

    return { data: { ...toMailSummary(message, mailbox), ...preview } };
  });
}
