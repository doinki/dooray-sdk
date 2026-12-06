import { createDoorayClient } from '@dooray-sdk/client';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResultSchema } from '@modelcontextprotocol/sdk/types.js';
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest';

import { registerCalendarTools } from './features/calendar';
import { registerProjectTools } from './features/project';
import { registerTaskTools } from './features/task';
import { registerWikiTools } from './features/wiki';

const api = createDoorayClient({ baseUrl: 'https://dooray.invalid', token: 'test' });
const client = new Client({ name: 'test-client', version: '1' });
const server = new McpServer({ name: 'test-server', version: '1' });

beforeAll(async () => {
  registerCalendarTools(server, api);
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
  for (const name of ['task_update', 'task_comment_update', 'wiki_update', 'calendar_event_update'])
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

test('an invitee who tries to decline one occurrence gets a series-specific error', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({
      header: {
        isSuccessful: false,
        resultCode: -200_441,
        resultMessage: 'USER_INVALID_ATTENDEE_CANNOT_DELETE_SCHEDULE_WITH_OPTION',
      },
      result: null,
    }),
  );
  const result = await client.callTool({
    arguments: { id: '3100000000000000801-20270111T010000Z', ref: '3100000000000000387' },
    name: 'calendar_event_delete',
  });

  expect(fetch).toHaveBeenCalledTimes(1);
  const [request] = fetch.mock.calls[0];
  expect(request).toBeInstanceOf(Request);
  expect(await (request as Request).json()).toEqual({ deleteType: 'this' });
  expect(readToolError(result)).toMatchObject({
    code: 'validation',
    hint: expect.stringContaining('only if the user wants to decline every occurrence'),
    message: expect.stringContaining('cannot decline individual occurrences'),
  });
});
