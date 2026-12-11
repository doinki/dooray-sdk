import type { DoorayClient } from '../../lib/dooray-client';
import type { CountedRestResponse, PageParams } from '../../lib/pagination';
import type { RestRequestInit } from '../../lib/rest-request';
import type { EmptyRestResponse, RestResponse } from '../../lib/rest-response';
import { url } from '../../lib/url';
import type { WorkflowClass } from './workflow-api';

export class ProjectTaskApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public create({ body, path }: { body: TaskCreateBody; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.post<TaskCreateResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/posts` },
      init,
    );
  }

  public createDraft({ body }: { body: TaskDraftCreateBody }, init?: RestRequestInit) {
    return this.#client.post<TaskDraftCreateResponse>({ body, path: 'project/v1/post-drafts' }, init);
  }

  public uploadDraftFile(
    {
      body,
      path,
    }: {
      body: FormData;
      path: { draftId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.post<TaskDraftFileUploadResponse>(
      {
        body,
        path: url`project/v1/post-drafts/${path.draftId}/files`,
      },
      { ...init, redirect: 'manual' },
    );
  }

  public get({ path }: { path: { projectId: string; taskId: string } }, init?: RestRequestInit) {
    return this.#client.get<TaskDetailResponse>(
      {
        path: url`project/v1/projects/${path.projectId}/posts/${path.taskId}`,
      },
      init,
    );
  }

  public getById({ path }: { path: { taskId: string } }, init?: RestRequestInit) {
    return this.#client.get<TaskDetailResponse>({ path: url`project/v1/posts/${path.taskId}` }, init);
  }

  public list(
    {
      params,
      path,
    }: {
      params?: TaskListParams;
      path: { projectId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.getPaginated<TaskListResponse>(
      {
        params,
        path: url`project/v1/projects/${path.projectId}/posts`,
      },
      init,
    );
  }

  public listAcrossProjects({ params }: { params: TaskListAcrossProjectsParams }, init?: RestRequestInit) {
    return this.#client.getPaginated<TaskListResponse>({ params, path: 'project/v2/projects/*/posts' }, init);
  }

  public move(
    {
      body,
      path,
    }: {
      body: TaskMoveBody;
      path: { projectId: string; taskId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.post<TaskMoveResponse>(
      {
        body,
        path: url`project/v1/projects/${path.projectId}/posts/${path.taskId}/move`,
      },
      init,
    );
  }

  public setAssigneeWorkflow(
    {
      body,
      path,
    }: {
      body: TaskSetWorkflowBody;
      path: { organizationMemberId: string; projectId: string; taskId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.put<EmptyRestResponse>(
      {
        body,
        path: url`project/v1/projects/${path.projectId}/posts/${path.taskId}/to/${path.organizationMemberId}`,
      },
      init,
    );
  }

  public setDone({ path }: { path: { projectId: string; taskId: string } }, init?: RestRequestInit) {
    return this.#client.post<EmptyRestResponse>(
      {
        path: url`project/v1/projects/${path.projectId}/posts/${path.taskId}/set-done`,
      },
      init,
    );
  }

  public setParent(
    {
      body,
      path,
    }: {
      body: TaskSetParentBody;
      path: { projectId: string; taskId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.post<TaskSetParentResponse>(
      {
        body,
        path: url`project/v1/projects/${path.projectId}/posts/${path.taskId}/set-parent-post`,
      },
      init,
    );
  }

  public setWorkflow(
    {
      body,
      path,
    }: {
      body: TaskSetWorkflowBody;
      path: { projectId: string; taskId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.post<EmptyRestResponse>(
      {
        body,
        path: url`project/v1/projects/${path.projectId}/posts/${path.taskId}/set-workflow`,
      },
      init,
    );
  }

  public update(
    {
      body,
      path,
    }: {
      body: TaskUpdateBody;
      path: { projectId: string; taskId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.put<EmptyRestResponse>(
      {
        body,
        path: url`project/v1/projects/${path.projectId}/posts/${path.taskId}`,
      },
      init,
    );
  }
}

export type TaskPriority = 'high' | 'highest' | 'low' | 'lowest' | 'none' | 'normal';

export interface TaskBody {
  content: string;
  mimeType: 'text/html' | 'text/plain' | 'text/x-markdown';
}

export type TaskWorkflowClass = WorkflowClass;

export type TaskUserInput =
  | { emailUser: { emailAddress: string; name?: string }; type: 'emailUser' }
  | { group: { projectMemberGroupId: string }; type: 'group' }
  | { member: { organizationMemberId: string }; type: 'member' };

// A task update replaces both lists; an omitted list is cleared.
export interface TaskUsersInput {
  cc?: TaskUserInput[];
  to?: TaskUserInput[];
}

export interface TaskSummary {
  closed: boolean;
  createdAt: string;
  dueDate?: null | string;
  // `false` (no due date) appears only on older tasks. Request bodies leave the field out: the docs mark it for removal,
  // and the live API saves `true` even when a create or update sends `false`.
  dueDateFlag?: boolean;
  // Closing the task overwrites it with the completion time.
  endedAt?: string;
  estimatedDays?: number;
  fileIdList: string[];
  id: string;
  milestone: { closedAt: null | string; id: string; name: string } | null;
  number: number;
  parent?: { id: string; number: number; subject: string } | null;
  priority: TaskPriority;
  project: { code: string; id: string; projectCategoryId: null | string };
  startedAt?: string;
  subject: string;
  tags: Array<{ id: string }>;
  taskNumber: string;
  updatedAt: string;
  users: {
    cc: Array<
      | {
          emailUser: { emailAddress: string; name: null | string };
          type: 'emailUser';
          workflow?: { id: string; name: string };
        }
      | {
          group: {
            code: string;
            members: Array<{ name: string; organizationMemberId: string; workflowId?: string }>;
            projectMemberGroupId: string;
          };
          type: 'group';
          workflow?: { id: string; name: string };
        }
      | {
          member: { name: string; organizationMemberId: string };
          type: 'member';
          workflow?: { id: string; name: string };
        }
    >;
    from:
      | { emailUser: { emailAddress: string; name: string }; type: 'emailUser' }
      | { member: { name: string; organizationMemberId: string }; type: 'member' };
    to: Array<
      | {
          emailUser: { emailAddress: string; name: null | string };
          type: 'emailUser';
          workflow?: { id: string; name: string };
        }
      | {
          group: {
            code: string;
            members: Array<{ name: string; organizationMemberId: string; workflowId: string }>;
            projectMemberGroupId: string;
          };
          type: 'group';
          workflow?: { id: string; name: string };
        }
      | {
          member: { name: string; organizationMemberId: string };
          type: 'member';
          workflow?: { id: string; name: string };
        }
    >;
  };
  workflow: { id: string; name: string };
  workflowClass: TaskWorkflowClass;
}

export interface Task {
  body: TaskBody;
  closed: boolean;
  createdAt: string;
  dueDate?: null | string;
  // `false` (no due date) appears only on older tasks. Request bodies leave the field out: the docs mark it for removal,
  // and the live API saves `true` even when a create or update sends `false`.
  dueDateFlag?: boolean;
  // Closing the task overwrites it with the completion time.
  endedAt?: string;
  estimatedDays?: number;
  fileIdList?: string[];
  files?: Array<{ id: string; name: string; size: number | string }>;
  id: string;
  milestone: { closedAt: null | string; id: string; name: string } | null;
  number: number;
  parent?: { id: string; number: number; subject: string } | null;
  priority: TaskPriority;
  project: { code: string; id: string; projectCategoryId: null | string };
  startedAt?: string;
  subject: string;
  tags: Array<{ id: string }>;
  taskNumber: string;
  updatedAt: string;
  users: {
    cc: Array<
      | {
          emailUser: { emailAddress: string; name: null | string };
          type: 'emailUser';
          workflow?: { id: string; name: string };
        }
      | {
          group: {
            code: string;
            members: Array<{ name: string; organizationMemberId: string; workflowId?: string }>;
            projectMemberGroupId: string;
          };
          type: 'group';
          workflow?: { id: string; name: string };
        }
      | {
          member: { name: string; organizationMemberId: string };
          type: 'member';
          workflow?: { id: string; name: string };
        }
    >;
    from:
      | { emailUser: { emailAddress: string; name: string }; type: 'emailUser' }
      | { member: { name: string; organizationMemberId: string }; type: 'member' };
    to: Array<
      | {
          emailUser: { emailAddress: string; name: null | string };
          type: 'emailUser';
          workflow?: { id: string; name: string };
        }
      | {
          group: {
            code: string;
            members: Array<{ name: string; organizationMemberId: string; workflowId: string }>;
            projectMemberGroupId: string;
          };
          type: 'group';
          workflow?: { id: string; name: string };
        }
      | {
          member: { name: string; organizationMemberId: string };
          type: 'member';
          workflow?: { id: string; name: string };
        }
    >;
  };
  workflow: { id: string; name: string };
  workflowClass: TaskWorkflowClass;
}

// The API ignores any other value without an error and falls back to its default order.
export type TaskListOrder =
  | '-createdAt'
  | '-postDueAt'
  | '-postUpdatedAt'
  | 'createdAt'
  | 'postDueAt'
  | 'postUpdatedAt';

export type TaskListParams = {
  ccMemberIds?: string[];
  createdAt?: string;
  dueAt?: string;
  fromEmailAddress?: string;
  fromMemberIds?: string[];
  milestoneIds?: string[];
  order?: TaskListOrder;
  parentPostId?: string;
  postNumber?: number;
  postWorkflowClasses?: TaskWorkflowClass[];
  postWorkflowIds?: string[];
  // A single substring of the title, not a list; the API does not split it on commas, and answers 500 to `[` or `]`.
  subjects?: string;
  tagIds?: string[];
  toMemberIds?: string[];
  toMemberSize?: 0 | 1;
  updatedAt?: string;
} & PageParams;

// Leaves out `milestoneIds`, `parentPostId`, `postNumber`, `postWorkflowIds`, `tagIds`, and `workflowIds`: project-scoped
// ids that the docs advise against across projects.
export type TaskListAcrossProjectsFilterParams = {
  ccMemberIds?: string[];
  createdAt?: string;
  dueAt?: string;
  fromMemberIds?: string[];
  order?: TaskListOrder;
  postWorkflowClasses?: TaskWorkflowClass[];
  toMemberIds?: string[];
} & PageParams;

// Takes exactly one of `projectIds` and `subjects`: the API rejects both or neither with 400. Either way, only
// projects the caller is a member of are searched. `totalCount` stops at 10000.
export type TaskListAcrossProjectsParams =
  | ({
      fromEmailAddress?: string;
      // 1 to 100 project ids.
      projectIds: string[];
      subjects?: never;
      toMemberSize?: 0 | 1;
      updatedAt?: string;
    } & TaskListAcrossProjectsFilterParams)
  | ({
      projectIds?: never;
      // Searches titles, case-insensitively: every space-separated word must appear, in any order, as a whole word or
      // part of one. The API rejects `&` with 400 and answers 500 to `[` or `]`.
      subjects: string;
      // Only `0` (no assignees) has an effect.
      toMemberSize?: 0;
      // Rejected with 400 when searching by `subjects`.
      updatedAt?: never;
    } & TaskListAcrossProjectsFilterParams);

export interface TaskListResponse extends CountedRestResponse {
  result: TaskSummary[];
}

export interface TaskDetailResponse extends RestResponse {
  result: Task;
}

export interface TaskCreateBody {
  // Documented as required, but the live API creates the task with an empty Markdown body without it.
  body?: TaskBody;
  dueDate?: null | string;
  endedAt?: null | string;
  milestoneId?: string;
  parentPostId?: string;
  priority?: TaskPriority;
  startedAt?: null | string;
  subject: string;
  tagIds?: string[];
  users?: TaskUsersInput;
}

export interface TaskCreateResponse extends RestResponse {
  result: { id: string; milestone: null };
}

export interface TaskUpdateBody {
  body?: TaskBody;
  dueDate?: null | string;
  endedAt?: null | string;
  estimatedDays?: null | number;
  milestoneId?: null | string;
  priority?: TaskPriority;
  startedAt?: null | string;
  subject?: string;
  tagIds?: string[];
  users?: TaskUsersInput;
  // Checked only when `body` is sent. Documented as 409 on a mismatch, but the live API answers 400
  // (`USER_INVALID_TASK_OVERWRITE`). No read endpoint returns the current version.
  version?: number;
}

export interface TaskSetWorkflowBody {
  workflowId: string;
}

export interface TaskSetParentBody {
  // `null` detaches the task from its parent.
  parentPostId: null | string;
}

export interface TaskMoveResponse extends RestResponse {
  result: {
    post: { id: string };
    project: { id: string };
  };
}

export interface TaskSetParentResponse extends RestResponse {
  result: {
    post: { id: string };
    // Documented as `{ id }`, but the live API returns only `projectCategoryId`.
    project: { projectCategoryId: null | string };
  };
}

export interface TaskMoveBody {
  includeSubPosts?: boolean;
  // A move to the project the task is already in is rejected with 400 (`USER_INVALID_TASK_MOVE_POSITION`).
  targetProjectId?: string;
}

export interface TaskDraftCreateBody {
  body?: TaskBody;
  dueDate?: null | string;
  milestoneId?: string;
  priority?: TaskPriority;
  projectId: string;
  subject: string;
  tagIds?: string[];
  users?: TaskUsersInput;
}

export interface TaskDraftCreateResponse extends RestResponse {
  result: {
    id: string;
    url: string;
  };
}

export interface TaskDraftFileUploadResponse extends RestResponse {
  result: {
    id: string;
  };
}
