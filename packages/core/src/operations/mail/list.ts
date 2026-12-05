import type { FetchMessageObject, ImapFlow, SearchObject } from 'imapflow';

import type { MailAuth } from '../../constants/mail';
import { DEFAULT_SIZE } from '../../schemas/pagination';
import type { MailSummary } from '../../utils/mail/mailbox';
import { toMailSummary, withReadOnlyMailbox } from '../../utils/mail/mailbox';

export interface MailListArgs {
  before?: number;
  from?: string;
  mailbox?: string;
  since?: string;
  size?: number;
  subject?: string;
  unseen?: boolean;
}

interface MailListContext {
  args: MailListArgs;
  auth: MailAuth;
}

export interface MailListResult {
  /** Newest (highest UID) first. */
  data: MailSummary[];
  mailbox: string;
  /** Pass as `before` to read the next page; omitted on the last page. */
  nextCursor?: number;
  uidValidity: number;
}

export async function runMailList({ args, auth }: MailListContext): Promise<MailListResult> {
  const { mailbox: mailboxPath = 'INBOX', size = DEFAULT_SIZE, ...filters } = args;

  return withReadOnlyMailbox(auth, mailboxPath, async (client, mailbox) => {
    const result: MailListResult = { data: [], mailbox: mailbox.path, uidValidity: mailbox.uidValidity };

    // UIDs start at 1, and IMAP would read the range `1:0` as `0:1`.
    if (filters.before === 1) return result;

    const matches = await client.search(toSearchQuery(filters), { uid: true });
    // imapflow resolves `false` when the server refuses the SEARCH; no match is an empty array.
    if (!matches) throw new Error('IMAP SEARCH was refused.');

    const uids = matches.toSorted((a, b) => b - a).slice(0, size);
    if (uids.length === 0) return result;

    const messages = await fetchEnvelopes(client, uids);
    result.data = messages.map((message) => toMailSummary(message, mailbox));
    if (matches.length > size) result.nextCursor = uids.at(-1);

    return result;
  });
}

/** imapflow skips an unset `from`, `subject` or `since`. */
function toSearchQuery({ before, unseen, ...rest }: Omit<MailListArgs, 'mailbox' | 'size'>): SearchObject {
  // ALL keeps the query valid with no filter set. imapflow parses a date-only `since` as UTC midnight.
  const query: SearchObject = { all: true, ...rest };
  // imapflow reads a present `seen` key as UNSEEN, even when undefined.
  if (unseen) query.seen = false;
  if (before) query.uid = `1:${before - 1}`;

  return query;
}

async function fetchEnvelopes(client: ImapFlow, uids: number[]): Promise<FetchMessageObject[]> {
  const messagesByUid = new Map<number, FetchMessageObject>();

  for await (const row of client.fetch(uids, { envelope: true, flags: true }, { uid: true })) {
    // A FETCH may split one message across rows; unsolicited rows for other messages are never read back.
    messagesByUid.set(row.uid, { ...messagesByUid.get(row.uid), ...row });
  }

  return uids
    .map((uid) => messagesByUid.get(uid))
    .filter((message): message is FetchMessageObject => message?.envelope !== undefined);
}
