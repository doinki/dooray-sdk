import { createDoorayClient } from '@dooray-sdk/client';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResultSchema } from '@modelcontextprotocol/sdk/types.js';
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest';

import { registerProjectTools } from './features/project';
import { registerTaskTools } from './features/task';
import { registerWikiTools } from './features/wiki';

const api = createDoorayClient({ baseUrl: 'https://dooray.invalid', token: 'test' });
const client = new Client({ name: 'test-client', version: '1' });
const server = new McpServer({ name: 'test-server', version: '1' });

beforeAll(async () => {
  registerProjectTools(server, api);
  registerTaskTools(server, api);
  registerWikiTools(server, api);
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);
  await client.connect(clientTransport);
});

afterEach(() => vi.restoreAllMocks());
afterAll(async () => {
  await client.close();
  await server.close();
});

function readToolError(result: unknown) {
  const { content, isError } = CallToolResultSchema.parse(result);
  expect(isError).toBe(true);
  const [item] = content;
  if (item?.type !== 'text') throw new Error('Expected a text error from the tool.');
  return JSON.parse(item.text).error;
}

test('tools that replace lists advertise destructive updates', async () => {
  const { tools } = await client.listTools();
  for (const name of ['task_update', 'task_comment_update', 'wiki_update'])
    expect(tools.find((tool) => tool.name === name)?.annotations, name).toMatchObject({ destructiveHint: true });
});

test('a lost webhook response tells the caller to verify the write before retrying', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'));
  const result = await client.callTool({
    arguments: { events: ['postCreated'], ref: '3100000000000000231', url: 'https://hooks.invalid/atlas' },
    name: 'project_hook_create',
  });

  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0]?.[0]).toMatchObject({ method: 'POST' });
  expect(readToolError(result)).toMatchObject({
    code: 'network',
    hint: expect.stringContaining('only after confirming it did not take effect'),
  });
});
