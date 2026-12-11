import type { DoorayClient } from '../../lib/dooray-client';
import type { CountedRestResponse, PageParams } from '../../lib/pagination';
import type { RestRequestInit } from '../../lib/rest-request';
import type { EmptyRestResponse, RestResponse } from '../../lib/rest-response';
import { url } from '../../lib/url';

export class WikiCommentApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public create(
    {
      body,
      path,
    }: {
      body: WikiCommentCreateBody;
      path: { pageId: string; wikiId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.post<WikiCommentCreateResponse>(
      {
        body,
        path: url`wiki/v1/wikis/${path.wikiId}/pages/${path.pageId}/comments`,
      },
      init,
    );
  }

  public delete({ path }: { path: { commentId: string; pageId: string; wikiId: string } }, init?: RestRequestInit) {
    return this.#client.delete<EmptyRestResponse>(
      {
        path: url`wiki/v1/wikis/${path.wikiId}/pages/${path.pageId}/comments/${path.commentId}`,
      },
      init,
    );
  }

  public get({ path }: { path: { commentId: string; pageId: string; wikiId: string } }, init?: RestRequestInit) {
    return this.#client.get<WikiCommentDetailResponse>(
      {
        path: url`wiki/v1/wikis/${path.wikiId}/pages/${path.pageId}/comments/${path.commentId}`,
      },
      init,
    );
  }

  public list(
    {
      params,
      path,
    }: {
      params?: WikiCommentListParams;
      path: { pageId: string; wikiId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.getPaginated<WikiCommentListResponse>(
      {
        params,
        path: url`wiki/v1/wikis/${path.wikiId}/pages/${path.pageId}/comments`,
      },
      init,
    );
  }

  public listByPages(
    { body, params }: { body: WikiCommentListByPagesBody; params?: WikiCommentListByPagesParams },
    init?: RestRequestInit,
  ) {
    return this.#client.postPaginated<WikiCommentListByPagesResponse>(
      { body, params, path: 'wiki/v1/pages/comments/fetch' },
      init,
    );
  }

  public update(
    {
      body,
      path,
    }: {
      body: WikiCommentUpdateBody;
      path: { commentId: string; pageId: string; wikiId: string };
    },
    init?: RestRequestInit,
  ) {
    return this.#client.put<EmptyRestResponse>(
      {
        body,
        path: url`wiki/v1/wikis/${path.wikiId}/pages/${path.pageId}/comments/${path.commentId}`,
      },
      init,
    );
  }
}

export interface WikiComment {
  body: { content: string; mimeType: 'text/x-markdown' };
  createdAt: string;
  creator: { member: { name: string; organizationMemberId: string }; type: 'member' };
  id: string;
  modifiedAt: string;
  page: { id: string };
}

export interface WikiCommentBodyInput {
  content: string;
}

export interface WikiCommentCreateBody {
  body: WikiCommentBodyInput;
}

export interface WikiCommentCreateResponse extends RestResponse {
  result: {
    id: string;
  };
}

export type WikiCommentListParams = PageParams;

export interface WikiCommentListResponse extends CountedRestResponse {
  result: WikiComment[];
}

export interface WikiCommentDetailResponse extends RestResponse {
  result: WikiComment;
}

export interface WikiCommentUpdateBody {
  body: WikiCommentBodyInput;
}

export interface WikiCommentAcrossPages {
  body: { content: string; mimeType: 'text/x-markdown' };
  createdAt: string;
  creator: { member: { organizationMemberId: string }; type: 'member' };
  files: Array<{
    createdAt: string;
    creator: { member: { organizationMemberId: string }; type: 'member' };
    id: string;
    mimeType: string;
    name: string;
    size: number;
  }>;
  id: string;
  modifiedAt: string;
  page: { id: string; wiki: { id: string; projectId: string } };
}

export interface WikiCommentListByPagesBody {
  // A start is required: `{from}~`, `{from}~{to}`, `today`, `thisweek`, or `prev-{N}d`. Comments made exactly at
  // either bound are left out.
  createdAt: string;
  order?: '-createdAt' | 'createdAt';
  // 1 to 100 page ids. Pages the caller cannot read are left out without an error.
  pageIds: string[];
}

// Without `size`, the client sends its usual 20, not the API's own default of 100.
export type WikiCommentListByPagesParams = PageParams;

export interface WikiCommentListByPagesResponse extends CountedRestResponse {
  result: WikiCommentAcrossPages[];
}
