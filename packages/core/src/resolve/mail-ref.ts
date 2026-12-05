import type { z } from 'zod';

import { DoorayError } from '../errors/surface';
import { mailRefSchema } from '../schemas/mail';

/** Identifies one message: a UID is only meaningful within its mailbox and UIDVALIDITY epoch. */
export type MailRef = z.infer<typeof mailRefSchema>;

/** `<mailbox>/<uidValidity>/<uid>`; the greedy mailbox group lets mailbox paths contain `/`. */
const MAIL_REF = /^(.+)\/([1-9]\d{0,9})\/([1-9]\d{0,9})$/u;

export function formatMailRef({ mailbox, uid, uidValidity }: MailRef): string {
  return `${mailbox}/${uidValidity}/${uid}`;
}

export function parseMailRef(ref: string): MailRef {
  const [, mailbox, validity, id] = MAIL_REF.exec(ref) ?? [];

  const parsed = mailRefSchema.safeParse({ mailbox, uid: Number(id), uidValidity: Number(validity) });
  if (!parsed.success) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Use a ref returned by mail_list.',
      message: 'Invalid mail ref.',
    });
  }

  return parsed.data;
}
