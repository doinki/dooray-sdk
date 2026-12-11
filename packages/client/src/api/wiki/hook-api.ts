import type { DoorayClient } from '../../lib/dooray-client';
import type { CountedRestResponse, PageParams } from '../../lib/pagination';
import type { RestRequestInit } from '../../lib/rest-request';
import type { EmptyRestResponse, RestResponse } from '../../lib/rest-response';
import { url } from '../../lib/url';

export class WikiHookApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public create({ body, path }: { body: WikiHookCreateBody; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.post<WikiHookCreateResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/wiki-hooks` },
      init,
    );
  }

  public delete({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.delete<EmptyRestResponse>(
      { path: url`project/v1/projects/${path.projectId}/wiki-hooks/${path.hookId}` },
      init,
    );
  }

  public get({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.get<WikiHookDetailResponse>(
      { path: url`project/v1/projects/${path.projectId}/wiki-hooks/${path.hookId}` },
      init,
    );
  }

  public list({ params, path }: { params?: WikiHookListParams; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.getPaginated<WikiHookListResponse>(
      { params, path: url`project/v1/projects/${path.projectId}/wiki-hooks` },
      init,
    );
  }

  public update(
    { body, path }: { body: WikiHookUpdateBody; path: { hookId: string; projectId: string } },
    init?: RestRequestInit,
  ) {
    return this.#client.put<WikiHookUpdateResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/wiki-hooks/${path.hookId}` },
      init,
    );
  }
}

export type WikiHookEvent =
  | 'pageCommentCreated'
  | 'pageCommentDeleted'
  | 'pageCommentUpdated'
  | 'pageCreated'
  | 'pageDeleted'
  | 'pageFileCreated'
  | 'pageFileDeleted'
  | 'pageMoved'
  | 'pageReferrerUpdated'
  | 'pageUpdated';

export type WikiHookMessageType = 'dooray' | 'slack';

export interface WikiHook {
  createdAt: string;
  createOrganizationMemberId: string;
  enabled: boolean;
  eventTypes: WikiHookEvent[];
  id: string;
  messageType: WikiHookMessageType;
  // `null` until the hook is first updated.
  updatedAt: null | string;
  updateOrganizationMemberId: null | string;
  url: string;
}

export interface WikiHookCreateBody {
  enabled?: boolean;
  eventTypes: WikiHookEvent[];
  messageType: WikiHookMessageType;
  url: string;
}

export interface WikiHookCreateResponse extends RestResponse {
  result: {
    id: string;
  };
}

export interface WikiHookDetailResponse extends RestResponse {
  result: WikiHook;
}

export type WikiHookListParams = {
  enabled?: boolean;
} & PageParams;

export interface WikiHookListResponse extends CountedRestResponse {
  result: WikiHook[];
}

// Replaces the whole hook: an omitted `enabled` disables it, and an empty `eventTypes` unsubscribes every event.
export interface WikiHookUpdateBody {
  enabled?: boolean;
  eventTypes: WikiHookEvent[];
  messageType: WikiHookMessageType;
  url: string;
}

export interface WikiHookUpdateResponse extends RestResponse {
  result: {
    id: string;
  };
}
