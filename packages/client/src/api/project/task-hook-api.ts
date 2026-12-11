import type { DoorayClient } from '../../lib/dooray-client';
import type { RestRequestInit } from '../../lib/rest-request';
import type { EmptyRestResponse, RestResponse } from '../../lib/rest-response';
import { url } from '../../lib/url';

export class ProjectTaskHookApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public create({ body, path }: { body: TaskHookCreateBody; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.post<TaskHookCreateResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/task-hooks` },
      init,
    );
  }

  public delete({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.delete<EmptyRestResponse>(
      { path: url`project/v1/projects/${path.projectId}/task-hooks/${path.hookId}` },
      init,
    );
  }

  public get({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.get<TaskHookDetailResponse>(
      { path: url`project/v1/projects/${path.projectId}/task-hooks/${path.hookId}` },
      init,
    );
  }

  public list({ path }: { path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.get<TaskHookListResponse>(
      { path: url`project/v1/projects/${path.projectId}/task-hooks` },
      init,
    );
  }
}

// The docs list 11 of these events and say the API ignores unknown ones. The live API also accepts and stores
// `postCommentUpdated` and the five marked below, which the web UI offers too.
export type TaskHookEvent =
  // Not in the docs.
  | 'postAssigneeChanged'
  | 'postBodyChanged'
  | 'postCommentCreated'
  // Not in the docs.
  | 'postCommentDeleted'
  // The docs name it only under `option`.
  | 'postCommentUpdated'
  | 'postCreated'
  // Not in the docs.
  | 'postDeleted'
  | 'postDueDateChanged'
  // Not in the docs.
  | 'postFileCreated'
  // Not in the docs.
  | 'postFileDeleted'
  | 'postMilestoneChanged'
  | 'postMoved'
  | 'postParentChanged'
  | 'postSubjectChanged'
  | 'postTagChanged'
  | 'postUserChanged'
  | 'postWorkflowChanged';

export interface TaskHookBodyOption {
  embedInlineImage?: boolean;
  include?: boolean;
}

export interface TaskHookOption {
  body?: TaskHookBodyOption;
}

export interface TaskHook {
  active: boolean;
  createdAt: string;
  id: string;
  option: TaskHookOption;
  // Kept wider than `TaskHookEvent`: hooks made in the web UI may hold events outside it.
  sendEvents: string[];
  updatedAt: string;
  url: string;
}

export interface TaskHookCreateBody {
  // Omitting it creates the hook with `body.include: true` and `body.embedInlineImage: false`.
  option?: TaskHookOption;
  sendEvents: TaskHookEvent[];
  url: string;
}

export interface TaskHookCreateResponse extends RestResponse {
  result: {
    id: string;
  };
}

export interface TaskHookDetailResponse extends RestResponse {
  result: TaskHook;
}

export interface TaskHookListResponse extends RestResponse {
  result: TaskHook[];
}
