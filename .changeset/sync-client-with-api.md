---
'@dooray-sdk/client': minor
---

Sync the client with the latest Dooray API docs, and with what the live API returns where it differs from the docs.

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
