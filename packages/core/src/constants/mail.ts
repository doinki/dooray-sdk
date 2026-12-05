export interface MailAuth {
  pass: string;
  user: string;
}

export const MAIL_BODY_FORMATS = ['markdown', 'html'] as const;

export type MailBodyFormat = (typeof MAIL_BODY_FORMATS)[number];

export const IMAP_SERVER = { host: 'imap.dooray.com', port: 993, secure: true } as const;

export const SMTP_SERVER = { host: 'smtp.dooray.com', port: 465, secure: true } as const;
