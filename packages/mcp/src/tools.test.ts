import { createDoorayClient } from '@dooray-sdk/client';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CallToolResultSchema } from '@modelcontextprotocol/sdk/types.js';

import { registerCalendarTools } from './features/calendar';
import { registerProjectTools } from './features/project';
import { registerStreamTools } from './features/stream';
import { registerTaskTools } from './features/task';
import { registerWikiTools } from './features/wiki';

const api = createDoorayClient({ baseUrl: 'https://dooray.invalid', token: 'test' });
const client = new Client({ name: 'test-client', version: '1' });
const server = new McpServer({ name: 'test-server', version: '1' });

beforeAll(async () => {
  registerCalendarTools(server, api);
  registerProjectTools(server, api);
  registerStreamTools(server, api);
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

function readToolErrorPayload(result: unknown): unknown {
  const { content, isError } = CallToolResultSchema.parse(result);
  expect(isError).toBe(true);
  const [item] = content;
  if (item?.type !== 'text') {
    throw new Error('Expected a text error from the tool.');
  }
  return JSON.parse(item.text);
}

test('tools that replace lists advertise destructive updates', async () => {
  const { tools } = await client.listTools();
  for (const name of ['task_update', 'task_comment_update', 'wiki_update', 'calendar_event_update']) {
    expect(tools.find((tool) => tool.name === name)?.annotations, name).toMatchObject({ destructiveHint: true });
  }
});

test('a lost webhook response tells the caller to verify the write before retrying', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'));
  const result = await client.callTool({
    arguments: { events: ['postCreated'], ref: '3100000000000000231', url: 'https://hooks.invalid/atlas' },
    name: 'project_hook_create',
  });

  expect(fetch).toHaveBeenCalledOnce();
  expect(fetch.mock.calls[0]?.[0]).toMatchObject({ method: 'POST' });
  expect(readToolErrorPayload(result)).toMatchObject({
    error: {
      code: 'network',
      hint: expect.stringContaining('only after confirming it did not take effect'),
    },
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

  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  await expect((request as Request).json()).resolves.toEqual({ deleteType: 'this' });
  expect(readToolErrorPayload(result)).toMatchObject({
    error: {
      code: 'validation',
      hint: expect.stringContaining('only if the user wants to decline every occurrence'),
      message: expect.stringContaining('cannot decline individual occurrences'),
    },
  });
});

test('the page after the end of the stream returns a null cursor', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({
      header: { isSuccessful: true, resultCode: 0, resultMessage: '' },
      result: [],
      totalCount: 0,
    }),
  );
  const result = await client.callTool({
    arguments: { before: '1781768002000000000', read: false },
    name: 'stream_list',
  });

  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  expect(Object.fromEntries(new URL((request as Request).url).searchParams)).toEqual({
    before: '1781768002000000000',
    read: 'false',
    size: '20',
  });
  expect(CallToolResultSchema.parse(result).structuredContent).toEqual({ cursor: null, data: [] });
});

test('a millisecond timestamp is rejected as a stream cursor before any request', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch');
  const result = await client.callTool({ arguments: { before: '1796570091000' }, name: 'stream_list' });

  expect(fetch).not.toHaveBeenCalled();
  const { content, isError } = CallToolResultSchema.parse(result);
  expect(isError).toBe(true);
  expect(content[0]).toMatchObject({
    text: expect.stringContaining('19-digit string containing a Unix timestamp in nanoseconds'),
  });
});

test.for([{ size: 0 }, { size: 201 }, { size: 1.5 }, { read: 'false' }, { before: '17817680020000000000' }])(
  'stream arguments %j are rejected before any request',
  async (args) => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    const result = await client.callTool({ arguments: args, name: 'stream_list' });

    expect(fetch).not.toHaveBeenCalled();
    expect(CallToolResultSchema.parse(result).isError).toBe(true);
  },
);

test('the largest stream page size is sent to the API', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({
      header: { isSuccessful: true, resultCode: 0, resultMessage: '' },
      result: [],
      totalCount: 0,
    }),
  );
  await client.callTool({ arguments: { size: 200 }, name: 'stream_list' });

  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  expect(Object.fromEntries(new URL((request as Request).url).searchParams)).toEqual({ size: '200' });
});

function okResponse(result: unknown, extra?: Record<string, unknown>): Response {
  return Response.json({ header: { isSuccessful: true, resultCode: 0, resultMessage: '' }, result, ...extra });
}

test.for([{}, { projectIds: ['3100000000000000231'], search: 'atlas' }])(
  'task_search with %j is rejected before any request',
  async (args) => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    const result = await client.callTool({ arguments: args, name: 'task_search' });

    expect(fetch).not.toHaveBeenCalled();
    expect(readToolErrorPayload(result)).toMatchObject({ error: { code: 'validation' } });
  },
);

test.for([
  { arguments: { search: '[release] notes' }, name: 'task_search' },
  { arguments: { ref: '3100000000000000231', search: 'release]' }, name: 'task_list' },
])('$name rejects brackets in search before any request', async ({ arguments: args, name }) => {
  const fetch = vi.spyOn(globalThis, 'fetch');
  const result = await client.callTool({ arguments: args, name });

  expect(fetch).not.toHaveBeenCalled();
  expect(readToolErrorPayload(result)).toMatchObject({ error: { code: 'validation' } });
});

test('a webhook that mixes task and project events is rejected before any request', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch');
  const result = await client.callTool({
    arguments: {
      events: ['postCreated', 'stateChanged'],
      ref: '3100000000000000231',
      url: 'https://hooks.invalid/atlas',
    },
    name: 'project_hook_create',
  });

  expect(fetch).not.toHaveBeenCalled();
  expect(readToolErrorPayload(result)).toMatchObject({ error: { code: 'validation' } });
});

test('project events create a project hook', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(okResponse({ id: '3100000000000000901' }));
  const result = await client.callTool({
    arguments: {
      events: ['stateChanged', 'wikiUseFlagChanged'],
      ref: '3100000000000000231',
      url: 'https://hooks.invalid/atlas',
    },
    name: 'project_hook_create',
  });

  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  expect(request).toMatchObject({ method: 'POST' });
  expect(new URL((request as Request).url).pathname).toBe('/project/v1/projects/3100000000000000231/project-hooks');
  await expect((request as Request).json()).resolves.toEqual({
    sendEvents: ['stateChanged', 'wikiUseFlagChanged'],
    url: 'https://hooks.invalid/atlas',
  });
  expect(CallToolResultSchema.parse(result).structuredContent).toEqual({ id: '3100000000000000901', type: 'project' });
});

test('task events create a task hook without the body by default', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(okResponse({ id: '3100000000000000902' }));
  const result = await client.callTool({
    arguments: { events: ['postCreated'], ref: '3100000000000000231', url: 'https://hooks.invalid/atlas' },
    name: 'project_hook_create',
  });

  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  expect(new URL((request as Request).url).pathname).toBe('/project/v1/projects/3100000000000000231/task-hooks');
  await expect((request as Request).json()).resolves.toEqual({
    option: { body: { embedInlineImage: false, include: false } },
    sendEvents: ['postCreated'],
    url: 'https://hooks.invalid/atlas',
  });
  expect(CallToolResultSchema.parse(result).structuredContent).toEqual({ id: '3100000000000000902', type: 'task' });
});

test('a non-attendee who responds to an event is told who can respond', async () => {
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(Response.json({ header: { resultMessage: 'POLICY_FORBIDDEN_ERROR' } }, { status: 403 }));
  const result = await client.callTool({
    arguments: { id: '3100000000000000801', ref: '3100000000000000387', status: 'accepted' },
    name: 'calendar_event_respond',
  });

  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  expect(new URL((request as Request).url).pathname).toBe(
    '/calendar/v1/calendars/3100000000000000387/events/3100000000000000801/set-status',
  );
  await expect((request as Request).json()).resolves.toEqual({ status: 'accepted' });
  expect(readToolErrorPayload(result)).toMatchObject({
    error: { code: 'validation', hint: expect.stringContaining('`users.to` or `users.cc`') },
  });
});

test('task_comment_search resolves each ref and sends the task ids in the body', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(okResponse([], { totalCount: 0 }));
  const result = await client.callTool({
    arguments: {
      created: '2026-12-01T09:00:00+09:00~',
      refs: [
        '3100000000000000231',
        '3100000000000000101/3100000000000000232',
        'https://example.dooray.com/project/tasks/3100000000000000233',
      ],
    },
    name: 'task_comment_search',
  });

  expect(CallToolResultSchema.parse(result).isError).toBeFalsy();
  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  expect(request).toMatchObject({ method: 'POST' });
  const { pathname, searchParams } = new URL((request as Request).url);
  expect(pathname).toBe('/project/v1/posts/logs/fetch');
  expect(Object.fromEntries(searchParams)).toEqual({ page: '0', size: '50' });
  await expect((request as Request).json()).resolves.toEqual({
    createdAt: '2026-12-01T09:00:00+09:00~',
    taskIds: ['3100000000000000231', '3100000000000000232', '3100000000000000233'],
  });
});

test('wiki_comment_search sends the page ids to the wiki endpoint', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(okResponse([], { totalCount: 0 }));
  await client.callTool({
    arguments: {
      created: 'prev-7d',
      refs: ['3100000000000000101/3100000000000000501', '3100000000000000502'],
      sort: 'created',
    },
    name: 'wiki_comment_search',
  });

  expect(fetch).toHaveBeenCalledOnce();
  const [[request]] = fetch.mock.calls;
  expect(request).toBeInstanceOf(Request);
  expect(new URL((request as Request).url).pathname).toBe('/wiki/v1/pages/comments/fetch');
  await expect((request as Request).json()).resolves.toEqual({
    createdAt: 'prev-7d',
    order: 'createdAt',
    pageIds: ['3100000000000000501', '3100000000000000502'],
  });
});
