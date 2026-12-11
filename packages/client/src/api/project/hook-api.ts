import type { DoorayClient } from '../../lib/dooray-client';
import type { RestRequestInit } from '../../lib/rest-request';
import type { EmptyRestResponse, RestResponse } from '../../lib/rest-response';
import { url } from '../../lib/url';
import type { TaskHookOption } from './task-hook-api';

export class ProjectHookApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public create({ body, path }: { body: ProjectHookCreateBody; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.post<ProjectHookCreateResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/project-hooks` },
      init,
    );
  }

  public delete({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.delete<EmptyRestResponse>(
      { path: url`project/v1/projects/${path.projectId}/project-hooks/${path.hookId}` },
      init,
    );
  }

  public get({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.get<ProjectHookDetailResponse>(
      { path: url`project/v1/projects/${path.projectId}/project-hooks/${path.hookId}` },
      init,
    );
  }

  public list({ path }: { path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.get<ProjectHookListResponse>(
      { path: url`project/v1/projects/${path.projectId}/project-hooks` },
      init,
    );
  }
}

export type ProjectHookEvent =
  | 'codeChanged'
  | 'driveUseFlagChanged'
  | 'memberChanged'
  | 'stateChanged'
  | 'wikiUseFlagChanged';

export interface ProjectHook {
  active: boolean;
  createdAt: string;
  id: string;
  // Returned for project hooks too, but it does not apply to them.
  option: TaskHookOption;
  sendEvents: ProjectHookEvent[];
  updatedAt: string;
  url: string;
}

export interface ProjectHookCreateBody {
  sendEvents: ProjectHookEvent[];
  url: string;
}

export interface ProjectHookCreateResponse extends RestResponse {
  result: {
    id: string;
  };
}

export interface ProjectHookDetailResponse extends RestResponse {
  result: ProjectHook;
}

export interface ProjectHookListResponse extends RestResponse {
  result: ProjectHook[];
}
