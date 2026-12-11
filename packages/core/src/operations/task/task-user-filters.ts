import type { DoorayApi } from '@dooray-sdk/client';

import { createMemberIdResolver } from '../../utils/resolve-member-id';

export interface TaskUserFilterArgs {
  assignee?: string[];
  author?: string[];
  cc?: string[];
}

export interface TaskUserFilterParams {
  ccMemberIds?: string[];
  fromMemberIds?: string[];
  toMemberIds?: string[];
  toMemberSize?: 0;
}

// Resolves `me`/`@me` to the caller's id; `none` among the assignees selects tasks without assignees.
export async function buildTaskUserFilters(
  api: DoorayApi,
  { assignee, author, cc }: TaskUserFilterArgs,
): Promise<TaskUserFilterParams> {
  const resolveMemberId = createMemberIdResolver(api);
  const params: TaskUserFilterParams = {};

  if (author?.length) {
    params.fromMemberIds = await Promise.all(author.map((value) => resolveMemberId(value)));
  }
  if (assignee?.length) {
    if (assignee.includes('none')) {
      params.toMemberSize = 0;
    } else {
      params.toMemberIds = await Promise.all(assignee.map((value) => resolveMemberId(value)));
    }
  }
  if (cc?.length) {
    params.ccMemberIds = await Promise.all(cc.map((value) => resolveMemberId(value)));
  }

  return params;
}
