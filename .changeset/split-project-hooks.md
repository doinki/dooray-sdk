---
'@dooray-sdk/client': minor
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Create webhooks through Dooray's separate task-hook and project-hook endpoints, which replace `POST /project/v1/projects/{project-id}/hooks`.

- **Breaking:** Client: `projectHook` targets `project-hooks` and takes only project events. `ProjectHookCreateBody` no longer has `type` or `option`.
- **Breaking:** Client: task events move to the new `projectTaskHook` API with `TaskHookEvent` and `TaskHookCreateBody`. `ProjectHookOption` and `ProjectHookBodyOption` are renamed to `TaskHookOption` and `TaskHookBodyOption`.
- Client: both hook APIs add `list`, `get`, and `delete`. `ProjectHookEvent` adds `driveUseFlagChanged` and `wikiUseFlagChanged`. `TaskHookEvent` includes `postAssigneeChanged`, `postCommentDeleted`, `postDeleted`, `postFileCreated`, and `postFileDeleted`, which the API accepts and stores but does not document.
- **Breaking:** Core: `HookCreateArgs` no longer has `type`, and `PROJECT_HOOK_TYPES` is removed. `runProjectHookCreate` creates a task hook when every event is a task event (`post*`) and a project hook when every event is a project event, and returns `{ id, type }`. Because each endpoint drops the other kind's events without an error, it rejects a mix of both kinds, an empty event list, and `includeBody` or `embedInlineImages` set to `true` with project events, before any request. It sends `option` only when `includeBody` or `embedInlineImages` is given; otherwise the API's default applies, which includes the body.
- Core: `PROJECT_EVENTS` and `TASK_EVENTS` add the events above.
- **Breaking:** MCP: `project_hook_create` no longer takes `type`. One call creates one kind of hook; to subscribe to both kinds, call it once per kind.
