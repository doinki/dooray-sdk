import { readMailAuth } from '../src/shared/mail-auth';

test('returns credentials with a trimmed user when both variables are set', () => {
  vi.stubEnv('DOORAY_MAIL_USER', '  sender@example.com ');
  vi.stubEnv('DOORAY_MAIL_PASSWORD', ' test-password ');

  expect(readMailAuth()).toEqual({ pass: ' test-password ', user: 'sender@example.com' });
});

test.for([
  [undefined, 'test-password'],
  ['', 'test-password'],
  ['  ', 'test-password'],
  ['sender@example.com', undefined],
  ['sender@example.com', ''],
])('returns undefined when user is %j and password is %j', ([user, pass]) => {
  vi.stubEnv('DOORAY_MAIL_USER', user);
  vi.stubEnv('DOORAY_MAIL_PASSWORD', pass);

  expect(readMailAuth()).toBeUndefined();
});
