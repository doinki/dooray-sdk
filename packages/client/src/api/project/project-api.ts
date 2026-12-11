import type { DoorayClient } from '../../lib/dooray-client';
import type { CountedRestResponse, PageParams } from '../../lib/pagination';
import type { RestRequestInit } from '../../lib/rest-request';
import type { EmptyRestResponse, RestResponse } from '../../lib/rest-response';
import { url } from '../../lib/url';

export class ProjectApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public activate({ path }: { path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.post<EmptyRestResponse>({ path: url`project/v1/projects/${path.projectId}/set-active` }, init);
  }

  public archive({ path }: { path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.post<EmptyRestResponse>({ path: url`project/v1/projects/${path.projectId}/set-archive` }, init);
  }

  public checkCreatable({ body }: { body: ProjectCheckCreatableBody }, init?: RestRequestInit) {
    return this.#client.post<EmptyRestResponse>({ body, path: 'project/v1/projects/is-creatable' }, init);
  }

  public create({ body }: { body: ProjectCreateBody }, init?: RestRequestInit) {
    return this.#client.post<ProjectCreateResponse>({ body, path: 'project/v1/projects' }, init);
  }

  public get({ path }: { path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.get<ProjectDetailResponse>({ path: url`project/v1/projects/${path.projectId}` }, init);
  }

  public getService({ path }: { path: { projectId: string; service: ProjectService } }, init?: RestRequestInit) {
    return this.#client.get<ProjectServiceDetailResponse>(
      { path: url`project/v1/projects/${path.projectId}/services/${path.service}` },
      init,
    );
  }

  public list({ params }: { params?: ProjectListParams } = {}, init?: RestRequestInit) {
    return this.#client.getPaginated<ProjectListResponse>(
      {
        params,
        path: 'project/v1/projects',
      },
      init,
    );
  }

  public update({ body, path }: { body: ProjectUpdateBody; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.put<EmptyRestResponse>({ body, path: url`project/v1/projects/${path.projectId}` }, init);
  }

  public updateService(
    { body, path }: { body: ProjectServiceUpdateBody; path: { projectId: string; service: ProjectService } },
    init?: RestRequestInit,
  ) {
    return this.#client.put<EmptyRestResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/services/${path.service}` },
      init,
    );
  }
}

export type ProjectScope = 'private' | 'public';

export type ProjectType = 'private' | 'public';

export type ProjectState = 'active' | 'archived' | 'deleted';

// Documented for the list only, and with `organizationId` in the detail, but the live API returns this same shape from
// both.
export interface Project {
  code: string;
  description: string;
  // Always present; `id` is `null` when the project does not use the drive service.
  drive: { id: null | string };
  id: string;
  organization: { id: string };
  projectCategoryId: null | string;
  scope: ProjectScope;
  state: ProjectState;
  type: ProjectType;
  // Always present; `id` is `null` when the project does not use the wiki service.
  wiki: { id: null | string };
}

export type ProjectListParams = {
  member?: string;
  // Undocumented: with `type: 'public'`, a list of scopes is rejected with 400. Send one scope, or omit `type`.
  scope?: ProjectScope | ProjectScope[];
  state?: ProjectState | ProjectState[];
  type?: ProjectType;
} & PageParams;

export interface ProjectListResponse extends CountedRestResponse {
  result: Project[];
}

export interface ProjectDetailResponse extends RestResponse {
  result: Project;
}

export interface ProjectCreateBody {
  code: string;
  description?: string;
  projectCategoryId?: string;
  scope: ProjectScope;
}

export interface ProjectCreateResponse extends RestResponse {
  result: { id: string };
}

export interface ProjectUpdateBody {
  code?: string;
  description?: string;
  projectCategoryId?: string;
  scope?: ProjectScope;
}

export interface ProjectCheckCreatableBody {
  code: string;
}

export type ProjectService = 'drive' | 'post' | 'wiki';

// Each field accepts only some levels, and the allowed set also depends on the service.
export interface ProjectServicePermission {
  commentUpdateOrDelete: 'fromOnly' | 'none';
  delete: 'fromOnly' | 'none' | 'projectMemberOnly';
  // The organizations whose members get `all` access.
  organizationIdList: string[];
  read: 'all' | 'basic';
  register: 'all' | 'basic';
  update: 'basic' | 'fromOnly' | 'none' | 'projectMemberOnly';
}

export interface ProjectServiceSettings {
  permission: ProjectServicePermission;
  use: boolean;
}

export interface ProjectServiceDetailResponse extends RestResponse {
  result: ProjectServiceSettings;
}

export interface ProjectServiceUpdateBody {
  // Replaces `organizationIdList` as a whole: sending `permission` without it removes every public organization.
  permission?: { organizationIdList?: string[] } & Omit<ProjectServicePermission, 'organizationIdList'>;
  // The API turns a service on but cannot turn it off: `false` is rejected with 400.
  use?: true;
}
