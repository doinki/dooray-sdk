import type { DoorayApi } from '@dooray-sdk/client';

import { COMMENT_SORT_FIELDS } from '../../constants/task';
import { MAX_SIZE } from '../../schemas';
import { fetchAllPages } from '../../utils/fetch-all-pages';
import { uniqueById, uniqueIds } from '../../utils/unique-ids';
import { toOrder } from '../task/sort-order';
import type { CommentSort } from '../task/task-comment-list';

export interface WikiCommentSearchArgs {
  all?: boolean;
  created: string;
  page?: number;
  pageIds: string[];
  size?: number;
  sort?: CommentSort;
}

interface WikiCommentSearchContext {
  api: DoorayApi;
  args: WikiCommentSearchArgs;
}

export async function runWikiCommentSearch({ api, args }: WikiCommentSearchContext) {
  const body = {
    createdAt: args.created,
    order: toOrder(args.sort, COMMENT_SORT_FIELDS),
    pageIds: uniqueIds(args.pageIds, 'wiki page IDs'),
  };

  if (args.all) {
    const { paging, result } = await fetchAllPages((page) =>
      api.wikiComment.listByPages({ body, params: { page, size: MAX_SIZE } }),
    );
    // Newest-first paging repeats a comment on the next page when a new comment arrives in between.
    const data = uniqueById(result);

    return { data, paging: { ...paging, size: data.length } };
  }

  const { paging, result } = await api.wikiComment.listByPages({
    body,
    params: { page: args.page, size: args.size },
  });

  return { data: result, paging };
}
