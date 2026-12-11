import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskCommentAcrossTasks } from '@dooray-sdk/client/project';

import { runTaskCommentSearch } from './task-comment-search';

type ListByTasks = DoorayApi['projectTaskComment']['listByTasks'];

const header = { isSuccessful: true, resultCode: 0, resultMessage: '' };

function comment(id: string): TaskCommentAcrossTasks {
  return {
    body: { content: 'Looks good.', mimeType: 'text/x-markdown' },
    createdAt: '2026-12-01T09:00:00+09:00',
    creator: { member: { organizationMemberId: '100' }, type: 'member' },
    files: [],
    id,
    modifiedAt: '2026-12-01T09:00:00+09:00',
    task: { id: '1', project: { id: '9' } },
    type: 'comment',
  };
}

function page(ids: string[], pageNumber: number, totalElements: number): Awaited<ReturnType<ListByTasks>> {
  return {
    header,
    paging: { hasNext: (pageNumber + 1) * 100 < totalElements, page: pageNumber, size: 100, totalElements },
    result: ids.map((id) => comment(id)),
    totalCount: totalElements,
  };
}

function fakeApi(listByTasks: ReturnType<typeof vi.fn<ListByTasks>>) {
  return { projectTaskComment: { listByTasks } } as unknown as DoorayApi;
}

test('sends created, the order, and deduplicated task ids in the body and paging in the query', async () => {
  const listByTasks = vi.fn<ListByTasks>().mockResolvedValue(page(['5'], 1, 101));

  const { data, paging } = await runTaskCommentSearch({
    api: fakeApi(listByTasks),
    args: { created: 'prev-7d', page: 1, size: 100, sort: 'created', taskIds: ['1', '2', '1'] },
  });

  expect(listByTasks).toHaveBeenCalledExactlyOnceWith({
    body: { createdAt: 'prev-7d', order: 'createdAt', taskIds: ['1', '2'] },
    params: { page: 1, size: 100 },
  });
  expect(data.map(({ id }) => id)).toStrictEqual(['5']);
  expect(paging.totalElements).toBe(101);
});

test('maps -created to -createdAt and sends no order when sort is omitted', async () => {
  const listByTasks = vi.fn<ListByTasks>().mockResolvedValue(page([], 0, 0));
  const api = fakeApi(listByTasks);

  await runTaskCommentSearch({ api, args: { created: 'today', sort: '-created', taskIds: ['1'] } });
  await runTaskCommentSearch({ api, args: { created: 'today', taskIds: ['1'] } });

  expect(listByTasks.mock.calls[0]?.[0].body.order).toBe('-createdAt');
  expect(listByTasks.mock.calls[1]?.[0].body.order).toBeUndefined();
});

test('fetches every page with the maximum size and drops comments repeated across pages', async () => {
  const listByTasks = vi
    .fn<ListByTasks>()
    .mockResolvedValueOnce(page(['3', '2'], 0, 150))
    .mockResolvedValueOnce(page(['2', '1'], 1, 150));

  const { data, paging } = await runTaskCommentSearch({
    api: fakeApi(listByTasks),
    args: { all: true, created: '2026-12-01T00:00:00+09:00~', page: 5, size: 10, taskIds: ['1'] },
  });

  expect(listByTasks.mock.calls.map(([{ params }]) => params)).toStrictEqual([
    { page: 0, size: 100 },
    { page: 1, size: 100 },
  ]);
  expect(data.map(({ id }) => id)).toStrictEqual(['3', '2', '1']);
  expect(paging).toStrictEqual({ hasNext: false, page: 0, size: 3, totalElements: 150 });
});

test.for<[string, string[], string]>([
  ['no task ids', [], 'No task IDs given.'],
  [
    'more than 100 task ids',
    Array.from({ length: 101 }, (_, index) => String(index)),
    'Too many task IDs: 101 (max 100).',
  ],
])('rejects %s before any request', async ([, taskIds, message]) => {
  const listByTasks = vi.fn<ListByTasks>();

  await expect(
    runTaskCommentSearch({ api: fakeApi(listByTasks), args: { created: 'today', taskIds } }),
  ).rejects.toThrow(message);
  expect(listByTasks).not.toHaveBeenCalled();
});

test('accepts 100 task ids once duplicates are removed', async () => {
  const listByTasks = vi.fn<ListByTasks>().mockResolvedValue(page([], 0, 0));
  const ids = Array.from({ length: 100 }, (_, index) => String(index));

  await runTaskCommentSearch({ api: fakeApi(listByTasks), args: { created: 'today', taskIds: [...ids, '0'] } });

  expect(listByTasks.mock.calls[0]?.[0].body.taskIds).toStrictEqual(ids);
});
