import type { DoorayApi } from '@dooray-sdk/client';
import type { TaskUserInput } from '@dooray-sdk/client/project';

import { createMemberIdResolver } from './resolve-member-id';
import { toMemberRef } from './task-user-ref';

export async function buildCreateUsers(
  api: DoorayApi,
  args: { assignees?: string[]; cc?: string[] },
): Promise<{ cc: TaskUserInput[] | undefined; to: TaskUserInput[] }> {
  const resolveMemberId = createMemberIdResolver(api);

  const assignees = args.assignees?.length ? args.assignees : ['@me'];
  const to = await Promise.all(assignees.map((value) => resolveMemberId(value)));
  const cc = args.cc?.length ? await Promise.all(args.cc.map((value) => resolveMemberId(value))) : undefined;

  return { cc: cc?.map((id) => toMemberRef(id)), to: to.map((id) => toMemberRef(id)) };
}
