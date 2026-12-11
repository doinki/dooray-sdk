import type { DoorayClient } from '../../lib/dooray-client';
import type { RestRequestInit } from '../../lib/rest-request';
import type { RestResponse } from '../../lib/rest-response';

export class StreamApi {
  readonly #client: DoorayClient;

  public constructor(client: DoorayClient) {
    this.#client = client;
  }

  public list({ params }: { params?: StreamListParams } = {}, init?: RestRequestInit) {
    return this.#client.get<StreamListResponse>({ params, path: 'common/v1/streams' }, init);
  }
}

export interface StreamBody {
  content: string;
  mimeType: string;
}

export interface StreamMember {
  name: string;
  organizationMemberId: string;
}

export interface StreamUser {
  member: StreamMember;
  type: 'member';
}

export interface StreamScheduleUser {
  member: { emailAddress?: string; status: 'accepted' | 'declined' | 'not_confirmed' | 'tentative' } & StreamMember;
  type: 'member';
}

export interface StreamEmailUser {
  emailUser: { emailAddress: string; name: null | string };
  type: 'emailUser';
}

// Group recipients are returned without a payload.
export type StreamPostUser = { type: 'group' } | StreamEmailUser | StreamUser;

export interface StreamEvent {
  body: { content: string; mimeType: null | string };
  createdAt: string;
  // An email user for comments that came in by email, and missing for some comments.
  creator?: { member: { isBot?: boolean } & StreamMember; type: 'member' } | StreamEmailUser;
  id: string;
  postId: string;
  read: boolean;
  type: string;
  updatedAt: null | string;
}

export interface StreamFileEvent {
  action: string;
  actionDetail: { type: string };
  creator: StreamUser;
  fileId: string;
  id: string;
  read: boolean;
  type: string;
}

export interface StreamMail {
  body: StreamBody;
  folder: { id: string; name: string };
  id: string;
  sentAt: string;
  subject: string;
  // Documented with a string `name`, but the live API returns `null` when the sender has no display name.
  users: { from: StreamEmailUser };
}

export interface StreamPage {
  body: StreamBody;
  createdAt: string;
  creator: StreamMember;
  id: string;
  parentPageId: null | string;
  read: boolean;
  referrers: Array<{ organizationMemberId: string }>;
  subject: string;
  wikiId: string;
}

export interface StreamPageComment {
  body: StreamBody;
  createdAt: string;
  creator: StreamMember;
  id: string;
  pageId: string;
  read: boolean;
  wikiId: null | string;
}

export interface StreamPost {
  body: StreamBody;
  createdAt: string;
  id: string;
  projectId: string;
  read: boolean;
  subject: string;
  updatedAt: string;
  users: { cc: StreamPostUser[]; from: StreamUser; to: StreamPostUser[] };
}

export interface StreamProject {
  action:
    | 'activated'
    | 'archived'
    | 'code_changed'
    | 'invited'
    | 'leaved'
    | 'open_organizations_changed'
    | 'open_permission_changed';
  actionDetail: { type: string };
  actor: { organizationMemberId: string };
  at: string;
  id: string;
  name: null | string;
}

export interface StreamSchedule {
  calendarId: string;
  endedAt: string;
  id: string;
  read: boolean;
  recurrenceRule?: {
    byday?: string;
    bymonth?: string;
    bymonthday?: string;
    frequency: 'daily' | 'monthly' | 'weekly' | 'yearly';
    interval: number;
    until?: string;
  };
  recurrenceType: 'modified' | 'none' | 'unmodified';
  startedAt: string;
  subject: string;
  users: { cc: StreamScheduleUser[]; from: StreamScheduleUser; to: StreamScheduleUser[] };
  wholeDayFlag: boolean;
}

export type StreamItem =
  | { event: StreamEvent; type: 'event' }
  | { fileEvent: StreamFileEvent; type: 'fileEvent' }
  | { mail: StreamMail; type: 'mail' }
  | { page: StreamPage; type: 'page' }
  | { pageComment: StreamPageComment; type: 'pageComment' }
  | { post: StreamPost; type: 'post' }
  | { project: StreamProject; type: 'project' }
  | { schedule: StreamSchedule; type: 'schedule' }
  // Activities of any other kind come with only `type: 'unknown'` and no payload.
  | { type: 'unknown' };

export interface StreamListParams {
  before?: string;
  read?: boolean;
  size?: number;
}

export interface StreamListResponse extends RestResponse {
  // Missing only when `result` is empty; otherwise pass it as the next request's `before`.
  cursor?: string;
  result: StreamItem[];
}
