import { buffer } from 'node:stream/consumers';

import type { ImapFlow, MessageStructureObject } from 'imapflow';

import type { MailBodyFormat } from '../../constants/mail';
import { DoorayError } from '../../errors/surface';
import { htmlToMarkdown } from './html-to-markdown';

/** Byte cap for the body preview, measured on the decoded UTF-8 text imapflow delivers. */
const MAX_BODY_BYTES = 256 * 1024;

/** Text types shown as the body, in order of preference among the branches of a `multipart/alternative`. */
const TEXT_TYPES: Record<MailBodyFormat, string[]> = {
  html: ['text/html', 'text/plain'],
  markdown: ['text/plain', 'text/html'],
};

export interface MailBody {
  /** Text content; HTML is converted to Markdown unless the HTML source was requested. */
  content: string;
  /** True when the preview may be incomplete. */
  truncated: boolean;
  /** Original MIME type of the part. */
  type: string;
}

export interface MailAttachment {
  filename?: string;
  size?: number;
  type: string;
}

export interface MailBodyPreview {
  attachments: MailAttachment[];
  /** The first inline text part; absent when the message has none. */
  body?: MailBody;
}

export async function readBodyPreview(
  client: ImapFlow,
  uid: number,
  structure: MessageStructureObject,
  format: MailBodyFormat,
): Promise<MailBodyPreview> {
  const attachments = listAttachments(structure);
  const bodyPart = findBody(structure, format);
  return bodyPart ? { attachments, body: await readBody(client, uid, bodyPart, format) } : { attachments };
}

/** Every file in document order, whichever branch of an alternative holds it: senders also put real files there. */
function listAttachments(node: MessageStructureObject): MailAttachment[] {
  if (isAttachment(node)) return [{ filename: attachmentName(node), size: node.size, type: node.type }];
  return node.type.startsWith('multipart/') ? (node.childNodes ?? []).flatMap((child) => listAttachments(child)) : [];
}

/**
 * The first inline text part in document order. A `multipart/alternative` instead takes the first branch whose body
 * is the most preferred text type on offer, however deep in the branch that part is nested.
 */
function findBody(node: MessageStructureObject, format: MailBodyFormat): MessageStructureObject | undefined {
  if (isAttachment(node)) return undefined;
  if (TEXT_TYPES[format].includes(node.type)) return node;
  if (!node.type.startsWith('multipart/')) return undefined;
  const bodies = (node.childNodes ?? []).flatMap((child) => findBody(child, format) ?? []);
  if (node.type !== 'multipart/alternative') return bodies[0];
  return bodies.find((body) => body.type === TEXT_TYPES[format][0]) ?? bodies[0];
}

function isAttachment(node: MessageStructureObject): boolean {
  return node.disposition === 'attachment' || attachmentName(node) !== undefined;
}

function attachmentName(node: MessageStructureObject): string | undefined {
  // Content-Disposition `filename` wins over the legacy Content-Type `name`; empty values count as missing.
  return [node.dispositionParameters?.filename, node.parameters?.name].find(Boolean);
}

async function readBody(
  client: ImapFlow,
  uid: number,
  part: MessageStructureObject,
  format: MailBodyFormat,
): Promise<MailBody> {
  // A non-multipart message has no part number; `TEXT` selects its whole body.
  // One window the size of the cap: the default 64 KiB windows cost a FETCH round trip each.
  const { content } = await client.download(uid, part.part ?? 'TEXT', {
    chunkSize: MAX_BODY_BYTES,
    maxBytes: MAX_BODY_BYTES,
    uid: true,
  });
  // Also the case when the message was expunged after the metadata FETCH; a plain Error maps to an IMAP failure.
  if (!content) throw new Error('Missing IMAP body part.');
  const bytes = await buffer(content);
  // Conservative: hitting the cap, or a larger declared (encoded) size, may mean the text was cut.
  const truncated = bytes.length >= MAX_BODY_BYTES || (part.size ?? 0) > MAX_BODY_BYTES;
  // In streaming mode the decoder drops a partial UTF-8 character at the cut instead of emitting U+FFFD.
  const text = new TextDecoder().decode(bytes, { stream: truncated });
  const converted = part.type === 'text/html' && format === 'markdown' ? toMarkdown(text) : text;
  return { content: converted, truncated, type: part.type };
}

function toMarkdown(html: string): string {
  try {
    return htmlToMarkdown(html);
  } catch {
    // Expected for markup nested too deeply to parse, but any failure is caught: the HTML source stays readable.
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass format "html" to read the HTML source.',
      message: 'Could not convert the HTML body to Markdown.',
    });
  }
}
