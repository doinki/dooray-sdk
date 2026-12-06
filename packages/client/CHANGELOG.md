# @dooray-sdk/client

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
