# @dooray-sdk/mcp

## 0.6.0

### Minor Changes

- [`27b6f16`](https://github.com/doinki/dooray-sdk/commit/27b6f16ad88eb100a912afd60cc2627e4a0a067c) Thanks [@doinki](https://github.com/doinki)! - Respond to calendar event invitations, and make the invitation mail optional.

  - Core: `runCalendarEventRespond` and `CALENDAR_EVENT_RESPONSE_STATUSES` respond to an event invitation with `accepted`, `tentative`, or `declined`. The 403 that the API returns to a member who is neither an attendee nor a CC member (`POLICY_FORBIDDEN_ERROR`) becomes a validation error that explains who can respond; other 403 errors keep their usual handling.
  - MCP: `calendar_event_respond`, marked destructive because a response replaces the previous one.
  - `sendMail` on `CalendarEventCreateArgs`, `CalendarEventUpdateArgs`, `calendar_event_create`, and `calendar_event_update`: set it to `false` to skip the mail to attendees.

- [`4bf10e0`](https://github.com/doinki/dooray-sdk/commit/4bf10e02cbda4d02803ffe5290797e0f30e5bdad) Thanks [@doinki](https://github.com/doinki)! - Add comment searches across tasks and wiki pages.

  - Core: `runTaskCommentSearch` and `runWikiCommentSearch` list the comments created in a time range on up to 100 tasks or wiki pages as one list, and `commentCreatedSchema` validates the range. The task search returns comments only, without the system events that the task comment list includes. With `all`, a comment repeated on a later page is dropped.
  - MCP: `task_comment_search` and `wiki_comment_search`, which take a list of task or wiki page refs as `refs`.

- [`baecf44`](https://github.com/doinki/dooray-sdk/commit/baecf446d44531b6ffba5cf7133be8db01684ac5) Thanks [@doinki](https://github.com/doinki)! - Add a task search across projects.

  - Core: `runTaskSearch` lists the tasks of up to 100 projects (`projectIds`), or searches task titles (`search`) in every project the caller is a member of. It takes exactly one of the two, and rejects `updated` together with `search`, and a `search` that contains `&`, `[`, or `]`, before any request. Each space-separated word of `search` must appear in the title, in any order.
  - Core: `uniqueIds`, `uniqueById`, and `MAX_ID_LIST_SIZE` in `@dooray-sdk/core/utils`.
  - MCP: `task_search`. The server instructions point to it for finding a task by title or task number.
  - Fix: `runTaskList` and `task_list` reject a `search` that contains `[` or `]` before any request, instead of passing on the API's 500 error, which suggested a retry.

- [`9632a0c`](https://github.com/doinki/dooray-sdk/commit/9632a0c2925337d781b836bee9e300a156204622) Thanks [@doinki](https://github.com/doinki)! - Create webhooks through Dooray's separate task-hook and project-hook endpoints, which replace `POST /project/v1/projects/{project-id}/hooks`.

  - **Breaking:** Client: `projectHook` targets `project-hooks` and takes only project events. `ProjectHookCreateBody` no longer has `type` or `option`.
  - **Breaking:** Client: task events move to the new `projectTaskHook` API with `TaskHookEvent` and `TaskHookCreateBody`. `ProjectHookOption` and `ProjectHookBodyOption` are renamed to `TaskHookOption` and `TaskHookBodyOption`.
  - Client: both hook APIs add `list`, `get`, and `delete`. `ProjectHookEvent` adds `driveUseFlagChanged` and `wikiUseFlagChanged`. `TaskHookEvent` includes `postAssigneeChanged`, `postCommentDeleted`, `postDeleted`, `postFileCreated`, and `postFileDeleted`, which the API accepts and stores but does not document.
  - **Breaking:** Core: `HookCreateArgs` no longer has `type`, and `PROJECT_HOOK_TYPES` is removed. `runProjectHookCreate` creates a task hook when every event is a task event (`post*`) and a project hook when every event is a project event, and returns `{ id, type }`. Because each endpoint drops the other kind's events without an error, it rejects a mix of both kinds, an empty event list, and `includeBody` or `embedInlineImages` set to `true` with project events, before any request. It sends `option` only when `includeBody` or `embedInlineImages` is given; otherwise the API's default applies, which includes the body.
  - Core: `PROJECT_EVENTS` and `TASK_EVENTS` add the events above.
  - **Breaking:** MCP: `project_hook_create` no longer takes `type`. One call creates one kind of hook; to subscribe to both kinds, call it once per kind.

### Patch Changes

- [`ff92d27`](https://github.com/doinki/dooray-sdk/commit/ff92d27c1d4b748454cdae06f0e518ffe8953c5f) Thanks [@doinki](https://github.com/doinki)! - Rewrite the text that the MCP server shows to agents so that it is consistent and states what an agent needs to call each tool correctly: the server instructions and description, tool titles and descriptions, parameter descriptions, validation messages, the `dooray-mcp://docs/body-syntax` resource, and the error messages and hints from core. Tool names, input schemas, and annotations are unchanged.

  - The body-syntax resource documents project member group mentions and what a mention in a task comment changes: it adds the member to the task's CC and, if needed, to the project, and `->` or `->>` before a mention changes the assignees when the comment is created.
  - `wiki_list`, `wiki_create`, `wiki_project_file_upload`, and `wiki_project_file_download` describe `ref` as the wiki's `id` from `wiki_project_list`.
  - `project_list` notes that `@me` drops the membership filter, unlike its default `me`.

- Updated dependencies [[`27b6f16`](https://github.com/doinki/dooray-sdk/commit/27b6f16ad88eb100a912afd60cc2627e4a0a067c), [`4bf10e0`](https://github.com/doinki/dooray-sdk/commit/4bf10e02cbda4d02803ffe5290797e0f30e5bdad), [`baecf44`](https://github.com/doinki/dooray-sdk/commit/baecf446d44531b6ffba5cf7133be8db01684ac5), [`c1a20a5`](https://github.com/doinki/dooray-sdk/commit/c1a20a5bbfcd008271270c1a533a1f26cb94ea14), [`ff92d27`](https://github.com/doinki/dooray-sdk/commit/ff92d27c1d4b748454cdae06f0e518ffe8953c5f), [`9632a0c`](https://github.com/doinki/dooray-sdk/commit/9632a0c2925337d781b836bee9e300a156204622), [`38ba990`](https://github.com/doinki/dooray-sdk/commit/38ba990ef639422efef7b7bc4ec9d952c0370b31)]:
  - @dooray-sdk/core@0.5.0
  - @dooray-sdk/client@0.2.0

## 0.5.0

### Minor Changes

- bebef09: Add the activity stream to core and the MCP server.
  - Core: `runStreamList`, which returns `{ cursor, data }`. `cursor` is `null` only when the API omits it on the last response; a page can be empty and still have a `cursor`. Items of type `unknown`, which carry no payload, are left out of `data`.
  - MCP: `stream_list`, which lists the caller's activity stream from the last two weeks, newest first. It pages by cursor instead of `page`: keep passing the returned `cursor` as `before`, even when `data` is empty, until `cursor` is `null`. `size` defaults to 20 and accepts up to 200. `before` must be a 19-digit nanosecond Unix timestamp, because the API answers millisecond and second timestamps with a response that looks like the end of the stream. `read: true` returns only read items, while `read: false` can leave out unread task and wiki items.

### Patch Changes

- Updated dependencies [bebef09]
  - @dooray-sdk/core@0.4.0

## 0.4.0

### Minor Changes

- 3979e15: Add calendar operations to core and calendar tools to the MCP server.
  - Core: `runCalendarList`, `runCalendarView`, `runCalendarCreate`, `runCalendarDelete`, `runCalendarEventList`, `runCalendarEventView`, `runCalendarEventCreate`, `runCalendarEventUpdate`, `runCalendarEventDelete`, and `runCalendarBusyHoursList`, along with `resolveCalendarId` and `buildCalendarEventUsers`.
  - MCP: `calendar_list`, `calendar_view`, `calendar_create`, `calendar_event_list`, `calendar_event_view`, `calendar_event_create`, `calendar_event_update`, `calendar_event_delete`, and `calendar_busy_hours_list`. Calendar-scoped tools take a 19-digit calendar id as `ref`.
  - Event start and end times are checked before the request: a timed event needs date-times with a timezone offset, and an all-day event needs dates with a timezone offset and must end after the day it starts.
  - Updating an event keeps omitted fields, including the attendee or CC list that was not passed. It refuses edits through an invitee's copy, which the API reports as successful without changing anything, and time changes on recurring events, which the API does not apply correctly.
  - Deleting an event removes only the given occurrence unless `deleteType` says otherwise; the API deletes the whole series when `deleteType` is omitted. Deleting through an invitee's copy declines the invitation, and an invitee who tries to decline a single occurrence of a recurring event gets an error that says so.

- 3979e15: Stop exposing `dueDateFlag`, a task field the Dooray API marks for removal.
  - **Breaking:** The core task create and update operations and the `task_create` and `task_update` tools no longer accept `dueDateFlag`. Pass `dueDate` alone; creating a task no longer sends the flag, and updating a task keeps its current value.
  - The `dueDate` descriptions of `task_create` and `task_update` ask for an ISO 8601 date-time with a timezone offset.

- 3979e15: Fix task and milestone operations that did not match the live Dooray API.
  - **Breaking:** `projectMilestone.update` requires `name` and `status` and accepts `null` dates; the API replaces the whole milestone and rejects partial bodies. The core operation and the `project_milestone_update` tool keep omitted fields; previously a partial update was rejected.
  - **Breaking:** `projectTask.list` takes `subjects` as a single string, and so does the `search` filter of the core operation and the `task_list` tool; the API matches it as one substring of the title, not as a list.
  - **Breaking:** `projectTask.setParent` returns `project.projectCategoryId` instead of `project.id`. It also accepts `parentPostId: null` to detach a task from its parent.
  - **Breaking:** `version` on a task update no longer accepts `null`, which the API rejects when `body` is sent.
  - Updating a task through the core operation or the `task_update` tool keeps group assignees and CCs as groups; previously they were replaced by the group's members.
  - Task input types accept group recipients, optional `users` and `users.to`, an optional draft `body` and `users`, `text/plain` bodies, and `milestoneId: null` on update.
  - Task type corrections: `startedAt`, `endedAt`, and `estimatedDays`; nullable `emailUser.name`; CC group members without `workflowId`; and `text/plain` bodies.

### Patch Changes

- 3979e15: Review the MCP server's tool descriptions, parameter descriptions, annotations, and instructions against the live Dooray API.
  - Correct descriptions that contradicted the API: `wiki_delete` keeps child pages and moves them up under the parent, `project_milestone_delete` fails while tasks are assigned to the milestone, `task_move` clears the milestone and tags, `project_status_update` keeps omitted fields, `project_list` lists both scopes by default, and `wiki_comment_list` returns the newest comment first.
  - Document behavior agents could not discover: `project_check_name` fails with a validation error naming the cause, `project_member_add` always returns a `null` id, `project_member_view` returns `null` for a member who never belonged to the project, `project_status_create` returns no status id, and webhooks cannot be listed or deleted.
  - Mark tools that replace lists or overwrite state as destructive, mark file downloads as not idempotent, and mark `project_email_create` as open-world.
  - Say that file paths refer to the server host and that a download's directory must already exist.
  - The server instructions explain who the caller is, that a name or task number is not a `ref`, how to page through lists, and when to retry after an error.
  - The body syntax resource documents inline images in wiki pages.

- 3979e15: Rewrite error hints as instructions an agent can act on.
  - After a network or server error, the hint says to retry a read once and to retry a write only after confirming it did not take effect, instead of retrying unconditionally.
  - Authentication and permission errors say not to retry and to tell the user.
  - A ref that cannot be parsed reports why — empty, the wrong kind of URL, or a URL without an id — and which forms the tool accepts. `RefError` takes an optional `hint` for this.

- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
- Updated dependencies [3979e15]
  - @dooray-sdk/client@0.1.0
  - @dooray-sdk/core@0.3.0

## 0.3.0

### Minor Changes

- 6f9c5c8: Add a `dooray-mcp://docs/body-syntax` resource documenting Dooray-flavored Markdown: task links and member mentions (`dooray://` URIs), inline images, callouts, collapsibles, column layouts, `:datetime`, and `uml`/`mermaid`/`chart`/`embed` code fences. Every body-accepting tool's `body` description and the server instructions point to it.

## 0.2.0

### Minor Changes

- 6a68073: Consolidate wiki update and remove draft operations.
  - **Breaking:** `wiki update` is now a single partial-update operation — pass any of title, body, or cc and the rest are kept (read-modify-write). The separate `update-title` / `update-body` / `update-cc` core operations and their `wiki_update_title` / `_body` / `_cc` MCP tools are removed.
  - **Breaking:** Task draft support is removed from core (`runTaskCreateDraft`, `runTaskUploadDraftFile`) and from the MCP server (`task_create_draft`, `task_upload_draft_file`), since a draft can only be completed in the Dooray UI. The raw `@dooray-sdk/client` still exposes the underlying API.

### Patch Changes

- Updated dependencies [6a68073]
  - @dooray-sdk/core@0.2.0

## 0.1.2

### Patch Changes

- 3bcdb01: Note in the `task_create` and `task_update` tool descriptions that projects may require tags. Point to `project_tag_list` so agents include any required tags and avoid creation/update failures.

## 0.1.1

### Patch Changes

- e716430: Drop `null` as an accepted `version` value in the `task_update` tool schema; omit the field to target the latest revision.
- Updated dependencies [e716430]
- Updated dependencies [e716430]
  - @dooray-sdk/core@0.1.1
  - @dooray-sdk/client@0.0.1

## 0.1.0

### Minor Changes

- 73a2216: Add MCP tools for Dooray wikis: pages, comments, files, and shared links.

### Patch Changes

- Updated dependencies [73a2216]
  - @dooray-sdk/core@0.1.0
