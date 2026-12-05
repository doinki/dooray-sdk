import type { DoorayClient } from '../../lib/dooray-client';
import type { RestRequestInit } from '../../lib/rest-request';
import type { RestResponse } from '../../lib/rest-response';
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

export interface WikiHookCreateBody {
  enabled?: boolean;
  eventTypes: WikiHookEvent[];
  messageType: 'dooray' | 'slack';
  url: string;
}

export interface WikiHookCreateResponse extends RestResponse {
  result: {
    id: string;
  };
}
