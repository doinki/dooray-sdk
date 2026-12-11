import type { ProjectHookEvent, TaskHookEvent } from '@dooray-sdk/client/project';

export const PROJECT_EVENTS = [
  'codeChanged',
  'driveUseFlagChanged',
  'memberChanged',
  'stateChanged',
  'wikiUseFlagChanged',
] as const satisfies readonly ProjectHookEvent[];

// Lists every `TaskHookEvent`; hook-create.test.ts fails to typecheck when one is missing.
export const TASK_EVENTS = [
  'postAssigneeChanged',
  'postBodyChanged',
  'postCommentCreated',
  'postCommentDeleted',
  'postCommentUpdated',
  'postCreated',
  'postDeleted',
  'postDueDateChanged',
  'postFileCreated',
  'postFileDeleted',
  'postMilestoneChanged',
  'postMoved',
  'postParentChanged',
  'postSubjectChanged',
  'postTagChanged',
  'postUserChanged',
  'postWorkflowChanged',
] as const satisfies readonly TaskHookEvent[];

export const PROJECT_HOOK_EVENTS = [...TASK_EVENTS, ...PROJECT_EVENTS] as const satisfies ReadonlyArray<
  ProjectHookEvent | TaskHookEvent
>;
