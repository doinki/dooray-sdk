import type { TaskUserInput } from '@dooray-sdk/client/project';

export function toMemberRef(organizationMemberId: string): TaskUserInput {
  return { member: { organizationMemberId }, type: 'member' };
}

export function toGroupRef(projectMemberGroupId: string): TaskUserInput {
  return { group: { projectMemberGroupId }, type: 'group' };
}

export function toEmailUserRef(emailUser: { emailAddress: string; name: null | string }): TaskUserInput {
  return { emailUser: { emailAddress: emailUser.emailAddress, name: emailUser.name ?? undefined }, type: 'emailUser' };
}
