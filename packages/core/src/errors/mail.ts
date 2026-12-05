import type { ImapFlowError } from 'imapflow';
import type { NodemailerError } from 'nodemailer';

import type { SurfaceError } from './surface';
import { DoorayError } from './surface';

type MailProtocol = 'IMAP' | 'SMTP';

const CHECK_DELIVERY_HINT = 'Check delivery before sending again.';

/** Drops the cause's message on purpose: it may quote the server reply or account details. */
export function fromMailError(error: unknown, protocol: MailProtocol): DoorayError {
  if (error instanceof DoorayError) return error;

  const cause = error instanceof Error ? error : undefined;

  return new DoorayError(protocol === 'IMAP' ? fromImapError(cause) : fromSmtpError(cause));
}

function fromImapError(error?: ImapFlowError): SurfaceError {
  if (error?.authenticationFailed) return authenticationFailure('IMAP');

  if (error?.mailboxMissing) {
    return {
      code: 'validation',
      hint: 'Use a path from mail_mailbox_list; paths are case-sensitive.',
      message: 'Mailbox not found.',
    };
  }

  return {
    code: 'server',
    hint: 'Check the mailbox path and the IMAP connection.',
    message: 'Could not read the IMAP mailbox.',
  };
}

function fromSmtpError(error?: NodemailerError): SurfaceError {
  const { code, command, responseCode = 0 } = error ?? {};

  if (code === 'EAUTH') return authenticationFailure('SMTP');

  if (code === 'EABORT') {
    return { code: 'cancelled', hint: CHECK_DELIVERY_HINT, message: 'Mail submission was cancelled.' };
  }

  // Only a 4xx/5xx reply to the envelope or message proves the server did not take it;
  // anything else (e.g. a dropped connection) may come after acceptance.
  const refused = (code === 'EENVELOPE' || code === 'EMESSAGE') && responseCode >= 400 && responseCode < 600;

  if (!refused) {
    return { code: 'server', hint: CHECK_DELIVERY_HINT, message: 'SMTP submission could not be confirmed.' };
  }

  if (responseCode < 500) {
    return { code: 'server', hint: 'Try again later.', message: 'SMTP temporarily rejected the message.' };
  }

  if (command === 'RCPT TO') {
    return {
      code: 'validation',
      hint: 'Check the recipient addresses and delivery permissions.',
      message: 'SMTP rejected the recipients.',
    };
  }

  return {
    code: 'server',
    hint: 'Check the sender permissions and the mail server policy.',
    message: 'SMTP rejected the submission.',
  };
}

function authenticationFailure(protocol: MailProtocol): SurfaceError {
  return {
    code: 'unauthorized',
    hint: 'Check the mail account and password.',
    message: `${protocol} authentication failed.`,
  };
}
