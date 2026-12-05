import { createClient } from '../src/shared/client';

test.for([undefined, '', '  '])('throws when DOORAY_TOKEN is %j, even with mail credentials set', (token) => {
  vi.stubEnv('DOORAY_TOKEN', token);
  vi.stubEnv('DOORAY_MAIL_USER', 'sender@example.com');
  vi.stubEnv('DOORAY_MAIL_PASSWORD', 'test-password');

  expect(createClient).toThrow('Missing DOORAY_TOKEN');
});
