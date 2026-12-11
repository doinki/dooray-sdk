import type { DoorayApi } from '@dooray-sdk/client';
import type { WikiCommentAcrossPages } from '@dooray-sdk/client/wiki';

import { runWikiCommentSearch } from './wiki-comment-search';

type ListByPages = DoorayApi['wikiComment']['listByPages'];

const header = { isSuccessful: true, resultCode: 0, resultMessage: '' };

function comment(id: string): WikiCommentAcrossPages {
  return {
    body: { content: 'Looks good.', mimeType: 'text/x-markdown' },
    createdAt: '2026-12-01T09:00:00+09:00',
    creator: { member: { organizationMemberId: '100' }, type: 'member' },
    files: [],
    id,
    modifiedAt: '2026-12-01T09:00:00+09:00',
    page: { id: '1', wiki: { id: '8', projectId: '9' } },
  };
}

function page(ids: string[], pageNumber: number, totalElements: number): Awaited<ReturnType<ListByPages>> {
  return {
    header,
    paging: { hasNext: (pageNumber + 1) * 100 < totalElements, page: pageNumber, size: 100, totalElements },
    result: ids.map((id) => comment(id)),
    totalCount: totalElements,
  };
}

function fakeApi(listByPages: ReturnType<typeof vi.fn<ListByPages>>) {
  return { wikiComment: { listByPages } } as unknown as DoorayApi;
}

test('sends created, the order, and deduplicated page ids in the body and paging in the query', async () => {
  const listByPages = vi.fn<ListByPages>().mockResolvedValue(page(['5'], 0, 1));

  await runWikiCommentSearch({
    api: fakeApi(listByPages),
    args: { created: 'thisweek', pageIds: ['1', '1', '2'], size: 20, sort: '-created' },
  });

  expect(listByPages).toHaveBeenCalledExactlyOnceWith({
    body: { createdAt: 'thisweek', order: '-createdAt', pageIds: ['1', '2'] },
    params: { page: undefined, size: 20 },
  });
});

test('fetches every page and drops comments repeated across pages', async () => {
  const listByPages = vi
    .fn<ListByPages>()
    .mockResolvedValueOnce(page(['3', '2'], 0, 150))
    .mockResolvedValueOnce(page(['2', '1'], 1, 150));

  const { data, paging } = await runWikiCommentSearch({
    api: fakeApi(listByPages),
    args: { all: true, created: 'prev-30d', pageIds: ['1'] },
  });

  expect(data.map(({ id }) => id)).toStrictEqual(['3', '2', '1']);
  expect(paging).toStrictEqual({ hasNext: false, page: 0, size: 3, totalElements: 150 });
});

test('rejects an empty page id list before any request', async () => {
  const listByPages = vi.fn<ListByPages>();

  await expect(
    runWikiCommentSearch({ api: fakeApi(listByPages), args: { created: 'today', pageIds: [] } }),
  ).rejects.toThrow('No wiki page IDs given.');
  expect(listByPages).not.toHaveBeenCalled();
});
