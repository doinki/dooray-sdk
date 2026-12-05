import type { MailAuth } from '@dooray-sdk/core/constants';

export function readMailAuth(): MailAuth | undefined {
  const user = process.env.DOORAY_MAIL_USER?.trim();
  const pass = process.env.DOORAY_MAIL_PASSWORD;

  return user && pass ? { pass, user } : undefined;
}
