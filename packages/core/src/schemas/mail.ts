import { z } from 'zod';

export const mailUidSchema = z.uint32().positive();

export const mailRefSchema = z.object({
  mailbox: z.string().min(1),
  uid: mailUidSchema,
  uidValidity: mailUidSchema,
});
