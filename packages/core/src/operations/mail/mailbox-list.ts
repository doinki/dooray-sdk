import type { MailAuth } from '../../constants/mail';
import { withImapClient } from '../../utils/mail/mailbox';

interface MailMailboxListContext {
  auth: MailAuth;
}

export async function runMailMailboxList({ auth }: MailMailboxListContext) {
  return withImapClient(auth, async (client) => {
    const mailboxes = await client.list();

    const selectable = mailboxes.filter(
      ({ flags }) => !flags.values().some((flag) => /^\\(?:noselect|nonexistent)$/iu.test(flag)),
    );

    return { data: selectable.map(({ path, specialUse }) => ({ path, specialUse })) };
  });
}
