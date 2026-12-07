import type { DoorayApi } from '@dooray-sdk/client';
import type { StreamItem } from '@dooray-sdk/client/common';
import { expect, test, vi } from 'vitest';

import { runStreamList } from './stream-list';

const header = { isSuccessful: true, resultCode: 0, resultMessage: '' };

const invited = {
  project: {
    action: 'invited',
    actionDetail: { type: 'invited' },
    actor: { organizationMemberId: '100' },
    at: '2026-12-01T10:00:00+09:00',
    id: '1',
    name: 'Atlas',
  },
  type: 'project',
} satisfies StreamItem;

const comment = {
  event: {
    body: { content: 'Looks good.', mimeType: 'text/x-markdown' },
    createdAt: '2026-12-01T09:00:00+09:00',
    creator: { member: { name: 'Ada', organizationMemberId: '100' }, type: 'member' },
    id: '2',
    postId: '3',
    read: true,
    type: 'comment',
    updatedAt: null,
  },
  type: 'event',
} satisfies StreamItem;

function fakeApi(response: Awaited<ReturnType<DoorayApi['stream']['list']>>) {
  const list = vi.fn<DoorayApi['stream']['list']>().mockResolvedValue(response);
  const api = { stream: { list } } as unknown as DoorayApi;

  return { api, list };
}

test('sends before, read, and size as query parameters and returns the next cursor', async () => {
  const { api, list } = fakeApi({ cursor: '1781768002000000000', header, result: [invited] });

  await expect(
    runStreamList({ api, args: { before: '1781854402000000000', read: false, size: 1 } }),
  ).resolves.toStrictEqual({ cursor: '1781768002000000000', data: [invited] });
  expect(list).toHaveBeenCalledWith({ params: { before: '1781854402000000000', read: false, size: 1 } });
});

test('sends no query parameters in a single request when the arguments are omitted', async () => {
  const { api, list } = fakeApi({ cursor: '1781768002000000000', header, result: [invited] });

  await runStreamList({ api, args: {} });

  expect(list).toHaveBeenCalledTimes(1);
  expect(list).toHaveBeenCalledWith({ params: {} });
});

test('leaves out unknown items and keeps the other items in order', async () => {
  const { api } = fakeApi({
    cursor: '1781768002000000000',
    header,
    result: [{ type: 'unknown' }, comment, { type: 'unknown' }, invited, { type: 'unknown' }],
  });

  await expect(runStreamList({ api, args: {} })).resolves.toStrictEqual({
    cursor: '1781768002000000000',
    data: [comment, invited],
  });
});

test('returns no items but keeps the cursor when a page holds only unknown items', async () => {
  const { api } = fakeApi({
    cursor: '1781768002000000000',
    header,
    result: [{ type: 'unknown' }, { type: 'unknown' }],
  });

  await expect(runStreamList({ api, args: {} })).resolves.toStrictEqual({ cursor: '1781768002000000000', data: [] });
});

test('keeps the cursor when the API returns an empty page before the end of the stream', async () => {
  const { api } = fakeApi({ cursor: '1781768002000000000', header, result: [] });

  await expect(runStreamList({ api, args: {} })).resolves.toStrictEqual({ cursor: '1781768002000000000', data: [] });
});

test('returns a null cursor when the last response omits it', async () => {
  const { api } = fakeApi({ header, result: [] });

  await expect(runStreamList({ api, args: {} })).resolves.toStrictEqual({ cursor: null, data: [] });
});
