# @dooray-sdk/client

## 0.2.0

### Minor Changes

- [`c1a20a5`](https://github.com/doinki/dooray-sdk/commit/c1a20a5bbfcd008271270c1a533a1f26cb94ea14) Thanks [@doinki](https://github.com/doinki)! - Stop sending `dueDateFlag`, which the Dooray API docs mark for removal from task requests.

  - **Breaking:** Client: `TaskCreateBody`, `TaskUpdateBody`, and `TaskDraftCreateBody` no longer have `dueDateFlag`. In a live check, the API saved `true` even when a create or update sent `false`. Task responses still return the field, with `false` only on older tasks.
  - Core: `runTaskUpdate` no longer sends the task's current `dueDateFlag` back with the update.

- [`9632a0c`](https://github.com/doinki/dooray-sdk/commit/9632a0c2925337d781b836bee9e300a156204622) Thanks [@doinki](https://github.com/doinki)! - Create webhooks through Dooray's separate task-hook and project-hook endpoints, which replace `POST /project/v1/projects/{project-id}/hooks`.

  - **Breaking:** Client: `projectHook` targets `project-hooks` and takes only project events. `ProjectHookCreateBody` no longer has `type` or `option`.
  - **Breaking:** Client: task events move to the new `projectTaskHook` API with `TaskHookEvent` and `TaskHookCreateBody`. `ProjectHookOption` and `ProjectHookBodyOption` are renamed to `TaskHookOption` and `TaskHookBodyOption`.
  - Client: both hook APIs add `list`, `get`, and `delete`. `ProjectHookEvent` adds `driveUseFlagChanged` and `wikiUseFlagChanged`. `TaskHookEvent` includes `postAssigneeChanged`, `postCommentDeleted`, `postDeleted`, `postFileCreated`, and `postFileDeleted`, which the API accepts and stores but does not document.
  - **Breaking:** Core: `HookCreateArgs` no longer has `type`, and `PROJECT_HOOK_TYPES` is removed. `runProjectHookCreate` creates a task hook when every event is a task event (`post*`) and a project hook when every event is a project event, and returns `{ id, type }`. Because each endpoint drops the other kind's events without an error, it rejects a mix of both kinds, an empty event list, and `includeBody` or `embedInlineImages` set to `true` with project events, before any request. It sends `option` only when `includeBody` or `embedInlineImages` is given; otherwise the API's default applies, which includes the body.
  - Core: `PROJECT_EVENTS` and `TASK_EVENTS` add the events above.
  - **Breaking:** MCP: `project_hook_create` no longer takes `type`. One call creates one kind of hook; to subscribe to both kinds, call it once per kind.

- [`38ba990`](https://github.com/doinki/dooray-sdk/commit/38ba990ef639422efef7b7bc4ec9d952c0370b31) Thanks [@doinki](https://github.com/doinki)! - Sync the client with the latest Dooray API docs, and with what the live API returns where it differs from the docs.

  - `project.getService` and `project.updateService`: a project's task, wiki, and drive service settings and permissions.
  - `projectTask.listAcrossProjects`: the tasks of up to 100 projects, or the tasks whose titles match a search in every project the caller is a member of.
  - `projectTaskComment.listByTasks` and `wikiComment.listByPages`: the comments created in a time range on up to 100 tasks or wiki pages.
  - `calendarEvent.setStatus`: respond to an event invitation.
  - `wikiHook.list`, `wikiHook.get`, `wikiHook.update`, and `wikiHook.delete`, and a new `driveHook` API that creates, lists, gets, updates, and deletes drive hooks.
  - `DoorayClient.postPaginated`: the POST counterpart of `getPaginated`.
  - `sendMail` on calendar event create and update bodies, `hasOtherAttendees` on calendar events, and `notificationText` on direct messages and on messages that start a thread.
  - Fix: a successful response whose header has `resultMessage: null` no longer throws `Unexpected response shape`; the client reads the message as `''`. `projectTaskComment.listByTasks` gets such a response on every call.
  - **Breaking:** `CalendarEvent.me` can lack `status`, `userType`, `member.name`, and `member.emailAddress`, because some events without attendees return only the member ID.
  - **Breaking:** `StreamEvent.creator` is optional, and is an email user for a task comment that came in by email. `StreamPageComment.wikiId` can be `null`. `StreamMail.users.from` is a `StreamEmailUser`, whose `name` can be `null`.
  - **Breaking:** `Project.drive` and `Project.wiki` are always present, and their `id` is `null` when the project does not use that service.
  - **Breaking:** `order` on `TaskListParams` and `TaskCommentListParams` takes only the API's order values (`TaskListOrder`, or `createdAt` and `-createdAt` for comments) instead of any string. The API ignores other values without an error.
  - **Breaking:** `DriveFileListParams.subTypes` takes `DriveFileSubType[]`.
  - **Breaking:** Wiki page `creator.member` no longer has `name`, which the API never returns.
  - `TaskCreateBody.body` is optional, and wiki page `files[].attachFileId` is always present.
  - Comments record live behavior that the docs leave out or state differently, such as the free-plan 401 (`SUBSCRIPTION_NOT_ALLOWED_BECAUSE_PAYMENT_FREE`), member search filters, `size` maximums, task move and `version` errors, `endedAt` on closing, and unknown IDs in `driveFile.getMetaById`.

## 0.1.0

### Minor Changes

- 3979e15: Add seven documented endpoints that were missing from the client.
  - `stream.list`: the activity stream.
  - `project.update`, `project.archive`, and `project.activate`: project updates, archiving, and reactivation.
  - `projectMember.remove`: project member removal.
  - `calendar.fetchBusyHours`: calendar busy hours.
  - `wikiHook.create`: wiki hook creation.

  Also correct related project types: `project.list` accepts multiple `state` and `scope` values, project members can have the `taskuser` role, and `projectMember.get` can return `null`.

- 3979e15: Fix calendar, member, wiki, and project types and behavior that did not match the live Dooray API.
  - **Breaking:** `calendarEvent.create` requires `body` and `users`; the API rejects requests without them.
  - **Breaking:** `member.search` requires `params`; the API rejects a search without a condition.
  - **Breaking:** Task comment bodies require `mimeType`; the API rejects a body without it.
  - `calendarEvent.delete` sends an empty body when none is given; the API rejects a request without one.
  - `projectMemberGroup.list` returns a flat `result`; the API nests the page in an extra array.
  - `wikiPage.move` returns the moved page instead of `null`.
  - Type corrections: subscription calendar events without `me`; calendar event `body.mimeType` as any string or `null`; nullable recurrence rule fields; the `sso` identity provider type; a nullable wiki `parentPageId`; template group members; and `text/plain` template bodies and guides.

- 3979e15: Fix response handling that did not match the live Dooray API.
  - **Breaking:** Integers outside the safe integer range, such as the IDs returned by `messengerMessage.sendDirect`, are kept as exact strings instead of rounded numbers.
  - **Breaking:** `resource.listReservable` requires `resourceCategoryId`.
  - Reservation lists no longer report `NaN` totals when the API omits `totalCount`.
  - Errors whose header contains only `resultMessage` keep the server's message.
  - `messengerMessage.sendDirect` accepts `channelType`.

- 3979e15: Fix task and milestone operations that did not match the live Dooray API.
  - **Breaking:** `projectMilestone.update` requires `name` and `status` and accepts `null` dates; the API replaces the whole milestone and rejects partial bodies. The core operation and the `project_milestone_update` tool keep omitted fields; previously a partial update was rejected.
  - **Breaking:** `projectTask.list` takes `subjects` as a single string, and so does the `search` filter of the core operation and the `task_list` tool; the API matches it as one substring of the title, not as a list.
  - **Breaking:** `projectTask.setParent` returns `project.projectCategoryId` instead of `project.id`. It also accepts `parentPostId: null` to detach a task from its parent.
  - **Breaking:** `version` on a task update no longer accepts `null`, which the API rejects when `body` is sent.
  - Updating a task through the core operation or the `task_update` tool keeps group assignees and CCs as groups; previously they were replaced by the group's members.
  - Task input types accept group recipients, optional `users` and `users.to`, an optional draft `body` and `users`, `text/plain` bodies, and `milestoneId: null` on update.
  - Task type corrections: `startedAt`, `endedAt`, and `estimatedDays`; nullable `emailUser.name`; CC group members without `workflowId`; and `text/plain` bodies.

- 3979e15: Paginate drive and contact lists to match the live Dooray API.
  - `driveFile.list` is paginated and returns `paging`.
  - `driveSharedLink.list` is paginated and returns `paging`; the API returns 20 links per page by default.
  - `contact.search` accepts `params` for pagination.
  - The drive file subtype for videos is `video` (previously `movie`).

### Patch Changes

- 3979e15: `project.update` accepts `scope` to make a project private or public.

## 0.0.1

### Patch Changes

- e716430: Preserve Dooray's error body on failed responses so the original `resultMessage` surfaces.
