import type { DoorayApi } from '@dooray-sdk/client';

import { COMMENT_SORT_FIELDS } from '../../constants/task';
import { MAX_SIZE } from '../../schemas';
import { fetchAllPages } from '../../utils/fetch-all-pages';
import { uniqueById, uniqueIds } from '../../utils/unique-ids';
import { toOrder } from './sort-order';
import type { CommentSort } from './task-comment-list';

export interface TaskCommentSearchArgs {
  all?: boolean;
  created: string;
  page?: number;
  size?: number;
  sort?: CommentSort;
  taskIds: string[];
}

interface TaskCommentSearchContext {
  api: DoorayApi;
  args: TaskCommentSearchArgs;
}

export async function runTaskCommentSearch({ api, args }: TaskCommentSearchContext) {
  const body = {
    createdAt: args.created,
    order: toOrder(args.sort, COMMENT_SORT_FIELDS),
    taskIds: uniqueIds(args.taskIds, 'task IDs'),
  };

  if (args.all) {
    const { paging, result } = await fetchAllPages((page) =>
      api.projectTaskComment.listByTasks({ body, params: { page, size: MAX_SIZE } }),
    );
    // Newest-first paging repeats a comment on the next page when a new comment arrives in between.
    const data = uniqueById(result);

    return { data, paging: { ...paging, size: data.length } };
  }

  const { paging, result } = await api.projectTaskComment.listByTasks({
    body,
    params: { page: args.page, size: args.size },
  });

  return { data: result, paging };
}
