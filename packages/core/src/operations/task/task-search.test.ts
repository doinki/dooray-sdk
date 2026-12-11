import type { DoorayApi } from '@dooray-sdk/client';

import type { TaskSearchArgs } from './task-search';
import { runTaskSearch } from './task-search';

type ListAcrossProjects = DoorayApi['projectTask']['listAcrossProjects'];

const header = { isSuccessful: true, resultCode: 0, resultMessage: '' };

function fakeApi() {
  const listAcrossProjects = vi.fn<ListAcrossProjects>().mockResolvedValue({
    header,
    paging: { hasNext: false, page: 0, size: 20, totalElements: 0 },
    result: [],
    totalCount: 0,
  });
  const getMe = vi.fn().mockResolvedValue({ result: { id: '200' } });
  const api = { member: { getMe }, projectTask: { listAcrossProjects } } as unknown as DoorayApi;

  return { api, getMe, listAcrossProjects };
}

test('lists the tasks of deduplicated project ids with the filters, sort, and paging', async () => {
  const { api, listAcrossProjects } = fakeApi();

  await runTaskSearch({
    api,
    args: {
      assignee: ['@me'],
      cc: ['300'],
      created: 'prev-7d',
      page: 1,
      projectIds: ['1', '2', '1'],
      size: 50,
      sort: '-updated',
      statusClass: ['working'],
      updated: 'today',
    },
  });

  expect(listAcrossProjects).toHaveBeenCalledExactlyOnceWith({
    params: {
      ccMemberIds: ['300'],
      createdAt: 'prev-7d',
      dueAt: undefined,
      order: '-postUpdatedAt',
      page: 1,
      postWorkflowClasses: ['working'],
      projectIds: ['1', '2'],
      size: 50,
      toMemberIds: ['200'],
      updatedAt: 'today',
    },
  });
});

test('searches by title and asks for unassigned tasks with assignee none', async () => {
  const { api, getMe, listAcrossProjects } = fakeApi();

  await runTaskSearch({ api, args: { assignee: ['none'], search: 'release notes' } });

  expect(listAcrossProjects.mock.calls[0]?.[0].params).toMatchObject({ subjects: 'release notes', toMemberSize: 0 });
  expect(listAcrossProjects.mock.calls[0]?.[0].params).not.toHaveProperty('projectIds');
  expect(listAcrossProjects.mock.calls[0]?.[0].params).not.toHaveProperty('updatedAt');
  expect(getMe).not.toHaveBeenCalled();
});

test.for(['', '  '])('treats the search %j as absent', async (search) => {
  const { api, listAcrossProjects } = fakeApi();

  await runTaskSearch({ api, args: { projectIds: ['1'], search } });

  expect(listAcrossProjects.mock.calls[0]?.[0].params).toMatchObject({ projectIds: ['1'] });
  expect(listAcrossProjects.mock.calls[0]?.[0].params).not.toHaveProperty('subjects');
});

test.for<[string, TaskSearchArgs, string]>([
  [
    'both projectIds and search',
    { projectIds: ['1'], search: 'release' },
    'Cannot pass both `projectIds` and `search`.',
  ],
  ['neither projectIds nor search', {}, 'Neither `projectIds` nor a non-blank `search` was passed.'],
  ['an empty search alone', { search: '' }, 'Neither `projectIds` nor a non-blank `search` was passed.'],
  ['a whitespace-only search alone', { search: '  ' }, 'Neither `projectIds` nor a non-blank `search` was passed.'],
  ['an empty projectIds list', { projectIds: [] }, 'No project IDs given.'],
  [
    'more than 100 project ids',
    { projectIds: Array.from({ length: 101 }, (_, index) => String(index)) },
    'Too many project IDs: 101 (max 100).',
  ],
  ['a project id that is not numeric', { projectIds: ['1', 'ABC'] }, 'Project IDs are not numeric: ABC.'],
  ['updated with search', { search: 'release', updated: 'today' }, '`updated` applies only with `projectIds`.'],
  ['a search containing &', { search: 'R&D' }, '`search` cannot contain `&`.'],
  ['a search containing [', { search: '[release' }, '`search` cannot contain `[` or `]`.'],
  ['a search containing ]', { search: 'notes]' }, '`search` cannot contain `[` or `]`.'],
])('rejects %s before any request', async ([, args, message]) => {
  const { api, getMe, listAcrossProjects } = fakeApi();

  await expect(runTaskSearch({ api, args: { ...args, assignee: ['@me'] } })).rejects.toThrow(message);
  expect(getMe).not.toHaveBeenCalled();
  expect(listAcrossProjects).not.toHaveBeenCalled();
});
