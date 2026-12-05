import { Readable } from 'node:stream';

import type { FetchMessageObject, ListResponse, MessageStructureObject } from 'imapflow';
import { ImapFlow } from 'imapflow';

import { runMailList } from '../src/operations/mail/list';
import { runMailMailboxList } from '../src/operations/mail/mailbox-list';
import { runMailView } from '../src/operations/mail/view';
import { formatMailRef, parseMailRef } from '../src/resolve/mail-ref';

const auth = { pass: 'test-password', user: 'sender@example.com' };
const inbox = { delimiter: '/', exists: 3, flags: new Set<string>(), path: 'INBOX', uidNext: 33, uidValidity: 7n };
/** Addresses the message `mockMessage` serves: UID 32 in `inbox`. */
const viewArgs = { ref: 'INBOX/7/32' };

/** Byte cap of the body preview. */
const BODY_LIMIT = 256 * 1024;

const invalidRefError = { code: 'validation', hint: 'Use a ref returned by mail_list.' };
const relistError = { code: 'validation', hint: 'List the mailbox again.' };
const unreadableError = {
  code: 'server',
  hint: 'Check the mailbox path and the IMAP connection.',
  message: 'Could not read the IMAP mailbox.',
};

beforeEach(() => {
  vi.spyOn(ImapFlow.prototype, 'connect').mockImplementation(async () => {});
  mockMailbox('INBOX');
});

function mockMailbox(path: string) {
  return vi.spyOn(ImapFlow.prototype, 'mailboxOpen').mockResolvedValue({ ...inbox, path });
}

function mockSearch(result: false | number[]) {
  return vi.spyOn(ImapFlow.prototype, 'search').mockResolvedValue(result);
}

/** Yields `rows` from FETCH, as split or unsolicited responses would arrive. */
function mockFetch(rows: Partial<FetchMessageObject>[]) {
  return vi.spyOn(ImapFlow.prototype, 'fetch').mockImplementation(async function* () {
    for (const row of rows) {
      await Promise.resolve();
      yield row as FetchMessageObject;
    }
  });
}

/** Makes FETCH return the viewed message with `bodyStructure` and neither envelope nor flags. */
function mockMessage(bodyStructure: MessageStructureObject) {
  return vi.spyOn(ImapFlow.prototype, 'fetchOne').mockResolvedValue({ bodyStructure, seq: 3, uid: 32 });
}

function multipart(type: string, childNodes: MessageStructureObject[]): MessageStructureObject {
  return { childNodes, type };
}

function alternative(...nodes: MessageStructureObject[]) {
  return multipart('multipart/alternative', nodes);
}

function mixed(...nodes: MessageStructureObject[]) {
  return multipart('multipart/mixed', nodes);
}

function related(...nodes: MessageStructureObject[]) {
  return multipart('multipart/related', nodes);
}

function plain(part: string): MessageStructureObject {
  return { part, type: 'text/plain' };
}

function html(part: string): MessageStructureObject {
  return { part, type: 'text/html' };
}

function pdf(filename: string, part: string): MessageStructureObject {
  return { disposition: 'attachment', dispositionParameters: { filename }, part, type: 'application/pdf' };
}

/** Serves each download call the next of `contents`, in order. */
function mockDownloads(...contents: (Buffer | string)[]) {
  const download = vi.spyOn(ImapFlow.prototype, 'download');
  for (const content of contents) {
    download.mockResolvedValueOnce({ content: Readable.from([content]), meta: {} });
  }
  return download;
}

describe('mail ref', () => {
  test.for(['INBOX', 'Archive/2026/Q1'])('round-trips mailbox %s', (mailbox) => {
    const ref = formatMailRef({ mailbox, uid: 32, uidValidity: 7 });
    expect(ref).toBe(`${mailbox}/7/32`);
    expect(parseMailRef(ref)).toEqual({ mailbox, uid: 32, uidValidity: 7 });
  });

  it('accepts the largest UID and UIDVALIDITY', () => {
    const ref = 'INBOX/4294967295/4294967295';
    expect(parseMailRef(ref)).toEqual({ mailbox: 'INBOX', uid: 4_294_967_295, uidValidity: 4_294_967_295 });
  });

  test.for([
    '',
    'INBOX',
    'INBOX/7',
    '/7/32',
    'INBOX/x/32',
    'INBOX/7/0',
    'INBOX/07/32',
    'INBOX/7/4294967296',
    'INBOX/4294967296/32',
  ])('rejects malformed ref %j', (ref) => {
    expect(() => parseMailRef(ref)).toThrow(expect.objectContaining(invalidRefError));
  });
});

describe('mail connection', () => {
  it('connects to the Dooray IMAP endpoint, opens INBOX read-only by default and closes the connection', async () => {
    const connect = vi.spyOn(ImapFlow.prototype, 'connect');
    const open = vi.spyOn(ImapFlow.prototype, 'mailboxOpen');
    const close = vi.spyOn(ImapFlow.prototype, 'close');
    mockSearch([]);
    await runMailList({ args: {}, auth });
    expect(connect.mock.contexts[0]).toMatchObject({
      options: { auth, host: 'imap.dooray.com', logger: false, port: 993, secure: true },
    });
    expect(open).toHaveBeenCalledExactlyOnceWith('INBOX', { readOnly: true });
    expect(close).toHaveBeenCalledOnce();
  });

  it('reports an IMAP authentication failure without the password', async () => {
    vi.spyOn(ImapFlow.prototype, 'connect').mockRejectedValue(
      Object.assign(new Error(auth.pass), { authenticationFailed: true }),
    );
    await expect(runMailList({ args: {}, auth })).rejects.toMatchObject({
      code: 'unauthorized',
      hint: 'Check the mail account and password.',
      message: 'IMAP authentication failed.',
    });
  });

  it('reports any other IMAP failure as an unreadable mailbox and still closes the connection', async () => {
    const close = vi.spyOn(ImapFlow.prototype, 'close');
    vi.spyOn(ImapFlow.prototype, 'connect').mockRejectedValue(new Error(auth.pass));
    await expect(runMailList({ args: {}, auth })).rejects.toMatchObject(unreadableError);
    expect(close).toHaveBeenCalledOnce();
  });

  it('reports a mailbox that does not exist and points to the mailbox list', async () => {
    // imapflow marks the failed open after checking the path against LIST.
    vi.spyOn(ImapFlow.prototype, 'mailboxOpen').mockRejectedValue(
      Object.assign(new Error(auth.pass), { mailboxMissing: true, responseStatus: 'NO' }),
    );
    await expect(runMailList({ args: { mailbox: 'Sent' }, auth })).rejects.toMatchObject({
      code: 'validation',
      hint: 'Use a path from mail_mailbox_list; paths are case-sensitive.',
      message: 'Mailbox not found.',
    });
  });

  test.for([undefined, 0n, 4_294_967_296n])(
    'rejects an unusable server UIDVALIDITY (%s) before SEARCH or FETCH',
    async (uidValidity) => {
      // ImapFlow leaves the field unset when EXAMINE omits UIDVALIDITY, despite its declared bigint type.
      vi.spyOn(ImapFlow.prototype, 'mailboxOpen').mockResolvedValue({ ...inbox, uidValidity: uidValidity! });
      const search = vi.spyOn(ImapFlow.prototype, 'search');
      const fetch = vi.spyOn(ImapFlow.prototype, 'fetchOne');
      await expect(runMailList({ args: {}, auth })).rejects.toMatchObject(unreadableError);
      await expect(runMailView({ args: viewArgs, auth })).rejects.toMatchObject(unreadableError);
      expect(search).not.toHaveBeenCalled();
      expect(fetch).not.toHaveBeenCalled();
    },
  );
});

describe('mail_mailbox_list', () => {
  /** A LIST entry with the fields the operation reads. */
  function listEntry(path: string, flags: string[] = [], specialUse?: string) {
    return { flags: new Set(flags), path, specialUse } as ListResponse;
  }

  it('lists the mailboxes that can be opened, with the role of system ones, without opening any', async () => {
    const list = vi.spyOn(ImapFlow.prototype, 'list').mockResolvedValue([
      listEntry('INBOX', [], '\\Inbox'),
      listEntry('sent', ['\\HasNoChildren', '\\Sent'], '\\Sent'),
      // A container that only holds other mailboxes, and a name listed without existing.
      listEntry('Projects', ['\\HasChildren', '\\Noselect']),
      listEntry('Projects/보관 편지함', ['\\HasNoChildren']),
      listEntry('Ghost', ['\\NonExistent']),
    ]);
    const open = vi.spyOn(ImapFlow.prototype, 'mailboxOpen');
    const close = vi.spyOn(ImapFlow.prototype, 'close');
    await expect(runMailMailboxList({ auth })).resolves.toEqual({
      data: [
        { path: 'INBOX', specialUse: '\\Inbox' },
        { path: 'sent', specialUse: '\\Sent' },
        { path: 'Projects/보관 편지함' },
      ],
    });
    // `listOnly` would skip the step in which imapflow resolves `specialUse`.
    expect(list).toHaveBeenCalledExactlyOnceWith();
    expect(open).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledOnce();
  });

  it('keeps the connection open until LIST settles, then closes it and reports the failure', async () => {
    const pendingList = Promise.withResolvers<ListResponse[]>();
    const list = vi.spyOn(ImapFlow.prototype, 'list').mockReturnValue(pendingList.promise);
    const close = vi.spyOn(ImapFlow.prototype, 'close');

    const result = runMailMailboxList({ auth });
    await vi.waitFor(() => expect(list).toHaveBeenCalledOnce());
    expect(close).not.toHaveBeenCalled();

    pendingList.reject(new Error(auth.pass));
    await expect(result).rejects.toMatchObject(unreadableError);
    expect(close).toHaveBeenCalledOnce();
  });
});

describe('mail_list', () => {
  it('returns the newest page by UID with a cursor and merges split FETCH rows', async () => {
    const search = mockSearch([7, 33, 15, 32]);
    const fetch = mockFetch([
      { envelope: { subject: 'newest' }, flags: new Set(), seq: 4, uid: 33 },
      { envelope: {}, seq: 3, uid: 32 },
      { flags: new Set(['\\SEEN']), seq: 3, uid: 32 },
      { envelope: { subject: 'third' }, seq: 2, uid: 15 },
      // Unsolicited updates for messages outside this page.
      { flags: new Set(['\\Seen']), seq: 1, uid: 7 },
      { flags: new Set(['\\Seen']), seq: 1 },
    ]);
    const list = await runMailList({ args: { size: 3 }, auth });
    expect(search).toHaveBeenCalledExactlyOnceWith({ all: true }, { uid: true });
    expect(fetch).toHaveBeenCalledExactlyOnceWith([33, 32, 15], { envelope: true, flags: true }, { uid: true });
    expect(list).toStrictEqual({
      data: [
        { ref: 'INBOX/7/33', seen: false, subject: 'newest', uid: 33 },
        { ref: 'INBOX/7/32', seen: true, uid: 32 },
        { ref: 'INBOX/7/15', seen: false, subject: 'third', uid: 15 },
      ],
      mailbox: 'INBOX',
      nextCursor: 15,
      uidValidity: 7,
    });
  });

  it('bounds SEARCH by the before cursor and omits nextCursor on the last page', async () => {
    const search = mockSearch([3, 5]);
    mockFetch([
      { envelope: {}, seq: 2, uid: 5 },
      { envelope: {}, seq: 1, uid: 3 },
    ]);
    const list = await runMailList({ args: { before: 10, size: 2 }, auth });
    expect(search).toHaveBeenCalledWith({ all: true, uid: '1:9' }, { uid: true });
    expect(list.data.map((message) => message.uid)).toEqual([5, 3]);
    expect(list).not.toHaveProperty('nextCursor');
  });

  it('maps filters to SEARCH criteria and opens the requested mailbox', async () => {
    const open = mockMailbox('Archive/2026');
    const search = mockSearch([]);
    const args = { before: 100, from: 'boss', mailbox: 'Archive/2026', since: '2026-11-01', subject: 'report' };
    await runMailList({ args: { ...args, unseen: true }, auth });
    await runMailList({ args: { ...args, unseen: false }, auth });
    expect(open).toHaveBeenCalledWith('Archive/2026', { readOnly: true });
    const criteria = { all: true, from: 'boss', since: '2026-11-01', subject: 'report', uid: '1:99' };
    expect(search.mock.calls).toEqual([
      [{ ...criteria, seen: false }, { uid: true }],
      [criteria, { uid: true }],
    ]);
  });

  it('returns an empty page without fetching when SEARCH matches nothing', async () => {
    mockSearch([]);
    const fetch = vi.spyOn(ImapFlow.prototype, 'fetch');
    await expect(runMailList({ args: {}, auth })).resolves.toStrictEqual({
      data: [],
      mailbox: 'INBOX',
      uidValidity: 7,
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('reports a SEARCH the server refused instead of an empty page', async () => {
    mockSearch(false);
    await expect(runMailList({ args: {}, auth })).rejects.toMatchObject(unreadableError);
  });

  it('returns an empty page without searching below UID 1', async () => {
    const search = vi.spyOn(ImapFlow.prototype, 'search');
    const list = await runMailList({ args: { before: 1 }, auth });
    expect(list.data).toEqual([]);
    expect(search).not.toHaveBeenCalled();
  });

  it('skips a message expunged between SEARCH and FETCH', async () => {
    mockSearch([5, 4, 3]);
    mockFetch([
      { envelope: {}, seq: 2, uid: 5 },
      // Only a flag update arrives for UID 4, and nothing at all for UID 3.
      { flags: new Set(), seq: 1, uid: 4 },
    ]);
    const list = await runMailList({ args: {}, auth });
    expect(list.data.map((message) => message.uid)).toEqual([5]);
  });
});

describe('mail_view', () => {
  it('rejects a malformed ref before connecting', async () => {
    const connect = vi.spyOn(ImapFlow.prototype, 'connect');
    await expect(runMailView({ args: { ref: 'INBOX/32' }, auth })).rejects.toMatchObject(invalidRefError);
    expect(connect).not.toHaveBeenCalled();
  });

  it('prefers the plain alternative and lists attachments', async () => {
    const fetchOne = mockMessage(
      mixed(
        alternative(plain('1.1'), html('1.2')),
        { ...pdf('report.pdf', '2'), parameters: { name: 'legacy.pdf' }, size: 1234 },
        { parameters: { name: 'notes.txt' }, part: '3', size: 5, type: 'text/plain' },
        { disposition: 'attachment', part: '4', type: 'application/octet-stream' },
      ),
    );
    const download = mockDownloads('안녕하세요');
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(fetchOne).toHaveBeenCalledExactlyOnceWith(
      32,
      { bodyStructure: true, envelope: true, flags: true },
      { uid: true },
    );
    expect(download.mock.calls).toEqual([[32, '1.1', { chunkSize: BODY_LIMIT, maxBytes: BODY_LIMIT, uid: true }]]);
    expect(data).toMatchObject({
      attachments: [
        { filename: 'report.pdf', size: 1234, type: 'application/pdf' },
        { filename: 'notes.txt', size: 5, type: 'text/plain' },
        { type: 'application/octet-stream' },
      ],
      body: { content: '안녕하세요', truncated: false, type: 'text/plain' },
      ref: 'INBOX/7/32',
    });
  });

  it('converts an HTML-only alternative to Markdown and keeps its MIME type', async () => {
    mockMessage(alternative(related(html('1.1'), { disposition: 'inline', part: '1.2', type: 'image/png' })));
    const download = mockDownloads('<p>안녕<b>하세요</b><img src="cid:logo"></p>');
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(download).toHaveBeenCalledOnce();
    expect(data.body).toEqual({ content: '안녕**하세요**', truncated: false, type: 'text/html' });
    expect(data.attachments).toEqual([]);
  });

  it('points to format html when the HTML body cannot be converted', async () => {
    // Nested deeper than the converter accepts.
    const source = `${'<div>'.repeat(600)}본문`;
    mockMessage(html('1'));
    mockDownloads(source, source);
    await expect(runMailView({ args: viewArgs, auth })).rejects.toMatchObject({
      code: 'validation',
      hint: 'Pass format "html" to read the HTML source.',
      message: 'Could not convert the HTML body to Markdown.',
    });
    const { data } = await runMailView({ args: { ...viewArgs, format: 'html' }, auth });
    expect(data.body?.content).toBe(source);
  });

  it('omits the body when there is no inline text part', async () => {
    mockMessage(mixed({ disposition: 'attachment', part: '1', type: 'text/plain' }));
    const download = vi.spyOn(ImapFlow.prototype, 'download');
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(data).not.toHaveProperty('body');
    expect(download).not.toHaveBeenCalled();
  });

  test.for([
    {
      content: `${'a'.repeat(BODY_LIMIT - 1)}한`,
      expected: 'a'.repeat(BODY_LIMIT - 1),
      size: undefined,
      truncated: true,
      when: 'the body reaches the cap (a split character is dropped)',
    },
    // Flowed or legacy-charset decoding can shrink a cut part below the cap.
    {
      content: 'preview',
      expected: 'preview',
      size: 6 * 1024 * 1024,
      truncated: true,
      when: 'the declared size exceeds the cap',
    },
    { content: 'short', expected: 'short', size: 5, truncated: false, when: 'the body and its declared size fit' },
  ])('sets truncated to $truncated when $when', async ({ content, expected, size, truncated }) => {
    mockMessage({ size, type: 'text/plain' });
    // Cuts the content at maxBytes, as the server does.
    const download = vi
      .spyOn(ImapFlow.prototype, 'download')
      .mockImplementation((_uid, _part, options) =>
        Promise.resolve({ content: Readable.from([Buffer.from(content).subarray(0, options?.maxBytes)]), meta: {} }),
      );
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(download).toHaveBeenCalledExactlyOnceWith(32, 'TEXT', {
      chunkSize: BODY_LIMIT,
      maxBytes: BODY_LIMIT,
      uid: true,
    });
    expect(data.body).toEqual({ content: expected, truncated, type: 'text/plain' });
  });

  it('rejects a message from another UIDVALIDITY epoch before fetching', async () => {
    const fetchOne = vi.spyOn(ImapFlow.prototype, 'fetchOne').mockResolvedValue(false);
    await expect(runMailView({ args: { ref: 'INBOX/6/32' }, auth })).rejects.toMatchObject({
      ...relistError,
      message: 'Mailbox UID validity changed.',
    });
    expect(fetchOne).not.toHaveBeenCalled();
  });

  it('rejects a ref whose message is gone', async () => {
    vi.spyOn(ImapFlow.prototype, 'fetchOne').mockResolvedValue(false);
    await expect(runMailView({ args: viewArgs, auth })).rejects.toMatchObject({
      ...relistError,
      message: 'Message not found.',
    });
  });

  it('reports a message without a body structure as an unreadable mailbox', async () => {
    vi.spyOn(ImapFlow.prototype, 'fetchOne').mockResolvedValue({ seq: 3, uid: 32 });
    await expect(runMailView({ args: viewArgs, auth })).rejects.toMatchObject(unreadableError);
  });

  it('reports a missing body part as an unreadable mailbox', async () => {
    mockMessage({ part: '1', type: 'text/plain' });
    vi.spyOn(ImapFlow.prototype, 'download').mockResolvedValue({});
    await expect(runMailView({ args: viewArgs, auth })).rejects.toMatchObject(unreadableError);
  });
});

describe('mail_view alternatives', () => {
  /** An HTML rendering that carries its inline image, placed as the second branch of an alternative. */
  const htmlWithLogo = related(html('2.1'), {
    disposition: 'inline',
    dispositionParameters: { filename: 'logo.png' },
    part: '2.2',
    type: 'image/png',
  });
  /** The usual shape of an HTML mail: a plain rendering beside the HTML one. */
  const plainBesideRelatedHtml = alternative(plain('1'), htmlWithLogo);

  test.for([
    ['the HTML branch of an alternative', 'html', '2', alternative(plain('1'), html('2'))],
    ['the only text part, though it is plain', 'html', '1', plain('1')],
    ['the first of two text parts', 'markdown', '1', mixed(plain('1'), plain('2'))],
    ['the first text part outside an alternative', 'markdown', '1', mixed(plain('1'), html('2'))],
    ['the first text part outside an alternative', 'html', '1', mixed(plain('1'), html('2'))],
    ['HTML nested in another multipart', 'html', '2.1', plainBesideRelatedHtml],
    ['a nested plain rendering over a direct HTML one', 'markdown', '2.1', alternative(html('1'), mixed(plain('2.1')))],
    ['the plain one of two nested renderings', 'markdown', '1.1', alternative(mixed(plain('1.1')), htmlWithLogo)],
    ['the HTML one of two nested renderings', 'html', '2.1', alternative(mixed(plain('1.1')), htmlWithLogo)],
    ['the first branch with the preferred type', 'markdown', '1.1', alternative(mixed(plain('1.1')), plain('2'))],
    ['the HTML of an HTML-only alternative', 'html', '1.1', alternative(related(html('1.1')))],
    ['the plain rendering when no branch has HTML', 'html', '1', alternative(plain('1'), mixed(pdf('a.pdf', '2.1')))],
  ] as const)('reads %s for format %s from part %s', async ([, format, part, structure]) => {
    mockMessage(structure);
    const download = mockDownloads('본문');
    const { data } = await runMailView({ args: { ...viewArgs, format }, auth });
    expect(download.mock.calls.map((call) => call[1])).toEqual([part]);
    expect(data.body?.content).toBe('본문');
  });

  it('prefers the plain rendering by default and still lists the files of the other branch', async () => {
    mockMessage(plainBesideRelatedHtml);
    const download = mockDownloads('본문');
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(download.mock.calls.map((call) => call[1])).toEqual(['1']);
    expect(data.body).toEqual({ content: '본문', truncated: false, type: 'text/plain' });
    expect(data.attachments).toEqual([{ filename: 'logo.png', type: 'image/png' }]);
  });

  it('keeps the files in document order through nested alternatives', async () => {
    mockMessage(
      mixed(
        pdf('1.pdf', '1'),
        alternative(
          mixed(
            pdf('2.pdf', '2.1.1'),
            alternative(mixed(plain('2.1.2.1.1'), pdf('3.pdf', '2.1.2.1.2'))),
            pdf('4.pdf', '2.1.3'),
          ),
        ),
        pdf('5.pdf', '3'),
      ),
    );
    mockDownloads('본문');
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(data.attachments.map((attachment) => attachment.filename)).toEqual([
      '1.pdf',
      '2.pdf',
      '3.pdf',
      '4.pdf',
      '5.pdf',
    ]);
  });

  it('passes over a text part sent as a file when choosing the rendering', async () => {
    mockMessage(alternative({ parameters: { name: 'body.txt' }, part: '1', type: 'text/plain' }, html('2')));
    const download = mockDownloads('<p>본문</p>');
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(download.mock.calls.map((call) => call[1])).toEqual(['2']);
    expect(data.body).toEqual({ content: '본문', truncated: false, type: 'text/html' });
    expect(data.attachments).toEqual([{ filename: 'body.txt', type: 'text/plain' }]);
  });

  it('lists the files of an alternative that has no text and omits the body', async () => {
    mockMessage(alternative(pdf('only.pdf', '1')));
    const { data } = await runMailView({ args: viewArgs, auth });
    expect(data.attachments).toEqual([{ filename: 'only.pdf', type: 'application/pdf' }]);
    expect(data).not.toHaveProperty('body');
  });

  it('finds the HTML source under deeply nested alternatives without walking them again', async () => {
    const depth = 12;
    const htmlPart = `${'2.'.repeat(depth - 1)}2`;
    let descents = 0;

    /** An alternative that counts each read of its children. */
    function countedAlternative(children: MessageStructureObject[]): MessageStructureObject {
      return {
        get childNodes() {
          descents += 1;
          return children;
        },
        type: 'multipart/alternative',
      };
    }

    // alternative[plain, alternative[plain, … alternative[plain, html]]]
    let branch: MessageStructureObject = { part: htmlPart, type: 'text/html' };
    for (let level = depth - 1; level >= 0; level -= 1) {
      branch = countedAlternative([{ part: `${'2.'.repeat(level)}1`, type: 'text/plain' }, branch]);
    }
    mockMessage(branch);
    const download = mockDownloads('<p>본문</p>');
    const { data } = await runMailView({ args: { ...viewArgs, format: 'html' }, auth });
    expect(download.mock.calls.map((call) => call[1])).toEqual([htmlPart]);
    expect(data.body?.type).toBe('text/html');
    // Walking a branch once to choose it and again to read it grows with the square of the depth, or doubles per level.
    expect(descents).toBeLessThanOrEqual(2 * depth);
  });
});
