import SMTPTransport from 'nodemailer/lib/smtp-transport';

import { runMailSend } from '../src/operations/mail/send';

const auth = { pass: 'test-password', user: 'sender@example.com' };
const minimalMail = { subject: 'test', text: '', to: [auth.user] };

const authenticationFailure = {
  code: 'unauthorized',
  hint: 'Check the mail account and password.',
  message: 'SMTP authentication failed.',
};
const temporaryRejection = {
  code: 'server',
  hint: 'Try again later.',
  message: 'SMTP temporarily rejected the message.',
};
const recipientRejection = {
  code: 'validation',
  hint: 'Check the recipient addresses and delivery permissions.',
  message: 'SMTP rejected the recipients.',
};
const policyRejection = {
  code: 'server',
  hint: 'Check the sender permissions and the mail server policy.',
  message: 'SMTP rejected the submission.',
};
const unconfirmed = {
  code: 'server',
  hint: 'Check delivery before sending again.',
  message: 'SMTP submission could not be confirmed.',
};

/** Makes every SMTP send fail with an error carrying `fields`; its message is the password so leaks are detectable. */
function mockSendFailure(fields: Record<string, unknown>) {
  const error = Object.assign(new Error(auth.pass), fields);
  return vi.spyOn(SMTPTransport.prototype, 'send').mockImplementation((_message, done) => done(error));
}

test('submits multiple To and CC recipients once and reports partial acceptance', async () => {
  const to = ['first@example.com', 'second@example.com'];
  const cc = ['copy@example.com', 'unavailable@example.com'];
  const mail = { cc, subject: '안내', text: '본문', to };
  const receipt = { accepted: [...to, cc[0]], messageId: '<test@example.com>', rejected: [cc[1]] };
  const { signal } = new AbortController();
  const send = vi.spyOn(SMTPTransport.prototype, 'send').mockImplementation((message, done) => {
    done(null, {
      ...receipt,
      envelope: message.message.getEnvelope(),
      envelopeTime: 0,
      messageSize: 0,
      messageTime: 0,
      response: '250 OK',
    });
  });
  await expect(runMailSend({ args: mail, auth, signal })).resolves.toEqual({ data: receipt });
  expect(send.mock.contexts[0]).toMatchObject({
    options: {
      auth,
      disableFileAccess: true,
      disableUrlAccess: true,
      host: 'smtp.dooray.com',
      port: 465,
      secure: true,
    },
  });
  expect(send).toHaveBeenCalledOnce();
  expect(send.mock.calls[0][0].data).toMatchObject({ from: auth.user, ...mail, signal });
});

test.for([
  [{ code: 'EAUTH' }, authenticationFailure],
  [{ code: 'ECONNECTION' }, unconfirmed],
  // A reply code alone does not prove refusal: this is a 421 that closes the connection mid-envelope.
  [{ code: 'ECONNECTION', command: 'CONN', responseCode: 421 }, unconfirmed],
  [{ code: 'EMESSAGE', command: 'DATA' }, unconfirmed],
  [{ code: 'EENVELOPE', command: 'RCPT TO', responseCode: 451 }, temporaryRejection],
  [{ code: 'EENVELOPE', command: 'RCPT TO', responseCode: 550 }, recipientRejection],
  [{ code: 'EENVELOPE', command: 'MAIL FROM', responseCode: 550 }, policyRejection],
  // The reply to the message content, after DATA itself was accepted.
  [{ code: 'EMESSAGE', command: 'DATA', responseCode: 554 }, policyRejection],
] as const)('maps SMTP failure %j to its recovery hint without the server reply', async ([fields, expected]) => {
  mockSendFailure(fields);
  const result = runMailSend({ args: minimalMail, auth });
  await expect(result).rejects.toMatchObject(expected);
  await expect(result).rejects.not.toThrow(auth.pass);
});

test('cancels the pending SMTP send while it is waiting for a socket', async () => {
  const controller = new AbortController();
  const socket = vi.spyOn(SMTPTransport.prototype, 'getSocket').mockImplementation(() => controller.abort());
  await expect(runMailSend({ args: minimalMail, auth, signal: controller.signal })).rejects.toMatchObject({
    code: 'cancelled',
    hint: 'Check delivery before sending again.',
    message: 'Mail submission was cancelled.',
  });
  expect(socket).toHaveBeenCalledOnce();
});
