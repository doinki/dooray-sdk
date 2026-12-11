import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskListAcrossProjectsParams } from '@dooray-sdk/client/project';

import { TASK_SORT_FIELDS } from '../../constants/task';
import { DoorayError } from '../../errors/surface';
import { uniqueIds } from '../../utils/unique-ids';
import { toOrder } from './sort-order';
import type { StatusClassInput, TaskListSort } from './task-list';
import { buildTaskUserFilters } from './task-user-filters';
import { assertSearchWithoutBrackets } from './title-search';

export interface TaskSearchArgs {
  assignee?: string[];
  author?: string[];
  cc?: string[];
  created?: string;
  due?: string;
  page?: number;
  // 1 to 100 project ids; pass exactly one of `projectIds` and `search`.
  projectIds?: string[];
  // Title words, searched in every project the caller is a member of: each space-separated word must appear in the
  // title, in any order and case-insensitively, as a whole word or part of one.
  search?: string;
  size?: number;
  sort?: TaskListSort;
  statusClass?: StatusClassInput[];
  // Applies with `projectIds` only.
  updated?: string;
}

interface TaskSearchContext {
  api: DoorayApi;
  args: TaskSearchArgs;
}

const MODE_HINT =
  'Use `projectIds` to list tasks in selected projects or `search` to match titles across the projects the caller belongs to.';

export async function runTaskSearch({ api, args }: TaskSearchContext) {
  const { created, due, page, size, sort, statusClass } = args;

  const scope = toScope(args);
  const params: TaskListAcrossProjectsParams = {
    createdAt: created,
    dueAt: due,
    order: toOrder(sort, TASK_SORT_FIELDS),
    page,
    postWorkflowClasses: statusClass,
    size,
    ...(await buildTaskUserFilters(api, args)),
    ...scope,
  };

  const { paging, result } = await api.projectTask.listAcrossProjects({ params });

  return { data: result, paging };
}

function toScope({
  projectIds,
  search,
  updated,
}: TaskSearchArgs): { projectIds: string[]; updatedAt?: string } | { subjects: string } {
  if (search !== undefined && search.trim() !== '') {
    if (projectIds !== undefined) {
      throw new DoorayError({
        code: 'validation',
        hint: MODE_HINT,
        message: 'Cannot pass both `projectIds` and `search`.',
      });
    }
    if (updated !== undefined) {
      throw new DoorayError({
        code: 'validation',
        hint: 'Omit `updated`, or pass `projectIds` instead of `search`.',
        message: '`updated` applies only with `projectIds`.',
      });
    }
    if (search.includes('&')) {
      throw new DoorayError({
        code: 'validation',
        hint: 'Search for another part of the title.',
        message: '`search` cannot contain `&`.',
      });
    }
    assertSearchWithoutBrackets(search);

    return { subjects: search };
  }

  if (projectIds === undefined) {
    throw new DoorayError({
      code: 'validation',
      hint: MODE_HINT,
      message: 'Neither `projectIds` nor a non-blank `search` was passed.',
    });
  }

  const ids = uniqueIds(projectIds, 'project IDs');
  const invalid = ids.filter((id) => !/^\d+$/.test(id));
  if (invalid.length > 0) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass numeric project IDs from project_list.',
      message: `Project IDs are not numeric: ${invalid.join(', ')}.`,
    });
  }

  return { projectIds: ids, updatedAt: updated };
}
