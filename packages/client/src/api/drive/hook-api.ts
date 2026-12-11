import type { DoorayClient } from '../../lib/dooray-client';
import type { CountedRestResponse, PageParams } from '../../lib/pagination';
import type { RestRequestInit } from '../../lib/rest-request';
import type { EmptyRestResponse, RestResponse } from '../../lib/rest-response';
import { url } from '../../lib/url';

export class DriveHookApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public create({ body, path }: { body: DriveHookCreateBody; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.post<DriveHookCreateResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/drive-hooks` },
      init,
    );
  }

  public delete({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.delete<EmptyRestResponse>(
      { path: url`project/v1/projects/${path.projectId}/drive-hooks/${path.hookId}` },
      init,
    );
  }

  public get({ path }: { path: { hookId: string; projectId: string } }, init?: RestRequestInit) {
    return this.#client.get<DriveHookDetailResponse>(
      { path: url`project/v1/projects/${path.projectId}/drive-hooks/${path.hookId}` },
      init,
    );
  }

  public list({ params, path }: { params?: DriveHookListParams; path: { projectId: string } }, init?: RestRequestInit) {
    return this.#client.getPaginated<DriveHookListResponse>(
      { params, path: url`project/v1/projects/${path.projectId}/drive-hooks` },
      init,
    );
  }

  public update(
    { body, path }: { body: DriveHookUpdateBody; path: { hookId: string; projectId: string } },
    init?: RestRequestInit,
  ) {
    return this.#client.put<EmptyRestResponse>(
      { body, path: url`project/v1/projects/${path.projectId}/drive-hooks/${path.hookId}` },
      init,
    );
  }
}

export type DriveHookEvent =
  | 'fileCcUserAdded'
  | 'fileCcUserChanged'
  | 'fileCcUserRemoved'
  | 'fileCopied'
  | 'fileCreated'
  | 'fileLocked'
  | 'fileMoved'
  | 'filePermanentlyDeleted'
  | 'fileRenamed'
  | 'fileRestored'
  | 'fileTagAdded'
  | 'fileTagRemoved'
  | 'fileTrashed'
  | 'fileUnlocked'
  | 'fileUpdated'
  | 'fileUserAdded'
  | 'fileUserChanged'
  | 'fileUserRemoved'
  | 'fileVersionDeleted'
  | 'fileVersionRestored'
  | 'folderAdminAdded'
  | 'folderAdminChanged'
  | 'folderAdminRemoved'
  | 'folderCopied'
  | 'folderCreated'
  | 'folderFilesAdded'
  | 'folderMemberAdded'
  | 'folderMemberChanged'
  | 'folderMemberRemoved'
  | 'folderMoved'
  | 'folderRenamed'
  | 'folderRestored'
  | 'folderRestrictionDisabled'
  | 'folderRestrictionEnabled'
  | 'folderTrashed'
  | 'sharedLinkCreated'
  | 'sharedLinkDeleted'
  | 'sharedLinkUpdated';

export type DriveHookMessageType = 'dooray' | 'slack';

export interface DriveHook {
  createdAt: string;
  createOrganizationMemberId: string;
  enabled: boolean;
  eventTypes: DriveHookEvent[];
  id: string;
  messageType: DriveHookMessageType;
  slackChannel: null | string;
  updatedAt: string;
  updateOrganizationMemberId: string;
  url: string;
}

export interface DriveHookCreateBody {
  enabled?: boolean;
  eventTypes: DriveHookEvent[];
  messageType: DriveHookMessageType;
  // Stored with the hook but not included in the messages it sends.
  slackChannel?: string;
  url: string;
}

export interface DriveHookCreateResponse extends RestResponse {
  result: {
    id: string;
  };
}

export interface DriveHookDetailResponse extends RestResponse {
  result: DriveHook;
}

export type DriveHookListParams = {
  enabled?: boolean;
} & PageParams;

export interface DriveHookListResponse extends CountedRestResponse {
  result: DriveHook[];
}

// Replaces the whole hook: an omitted `enabled` disables it and an omitted `slackChannel` clears it.
export interface DriveHookUpdateBody {
  enabled?: boolean;
  eventTypes: DriveHookEvent[];
  messageType: DriveHookMessageType;
  slackChannel?: string;
  url: string;
}
