import type { DoorayApi } from '@dooray-sdk/client';

import { runTaskList } from './task-list';

type List = DoorayApi['projectTask']['list'];

const header = { isSuccessful: true, resultCode: 0, resultMessage: '' };

function fakeApi() {
  const list = vi.fn<List>().mockResolvedValue({
    header,
    paging: { hasNext: false, page: 0, size: 20, totalElements: 0 },
    result: [],
    totalCount: 0,
  });
  const getMe = vi.fn().mockResolvedValue({ result: { id: '200' } });
  const api = { member: { getMe }, projectTask: { list } } as unknown as DoorayApi;

  return { api, getMe, list };
}

test('sends a search with `&` as the title filter', async () => {
  const { api, list } = fakeApi();

  await runTaskList({ api, args: { projectId: '1', search: 'R&D' } });

  expect(list.mock.calls[0]?.[0]).toMatchObject({ params: { subjects: 'R&D' }, path: { projectId: '1' } });
});

test.for(['[release', 'notes]'])('rejects the search %j before any request', async (search) => {
  const { api, getMe, list } = fakeApi();

  await expect(runTaskList({ api, args: { assignee: ['@me'], projectId: '1', search } })).rejects.toThrow(
    '`search` cannot contain `[` or `]`.',
  );
  expect(getMe).not.toHaveBeenCalled();
  expect(list).not.toHaveBeenCalled();
});
