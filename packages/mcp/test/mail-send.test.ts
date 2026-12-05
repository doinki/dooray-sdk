import { runMailSend } from '@dooray-sdk/core';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { registerMailSend } from '../src/features/mail/send';

vi.mock(import('@dooray-sdk/core'));

const mail = { subject: 'test', text: '', to: ['sender@example.com'] };

test('mail_send rejects invalid arguments before submitting', async () => {
  const server = new McpServer({ name: 'test', version: '0.0.0' });
  registerMailSend(server, { pass: 'test-password', user: 'sender@example.com' });
  const client = new Client({ name: 'test', version: '0.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  const invalid = [
    { to: ['not an address'] },
    { cc: ['not an address'] },
    { to: [] },
    { subject: 'first\nsecond' },
    { subject: 'first\rsecond' },
  ];
  const results = await Promise.all(
    invalid.map((fields) => client.callTool({ arguments: { ...mail, ...fields }, name: 'mail_send' })),
  );
  expect(results.map((result) => result.isError)).toEqual(invalid.map(() => true));
  expect(runMailSend).not.toHaveBeenCalled();

  vi.mocked(runMailSend).mockResolvedValue({ data: { accepted: mail.to, messageId: '<id>', rejected: [] } });
  const sent = await client.callTool({ arguments: mail, name: 'mail_send' });
  expect(sent.isError).toBeFalsy();
  expect(runMailSend).toHaveBeenCalledOnce();
});
