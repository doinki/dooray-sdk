---
'@dooray-sdk/client': minor
'@dooray-sdk/core': patch
---

Stop sending `dueDateFlag`, which the Dooray API docs mark for removal from task requests.

- **Breaking:** Client: `TaskCreateBody`, `TaskUpdateBody`, and `TaskDraftCreateBody` no longer have `dueDateFlag`. In a live check, the API saved `true` even when a create or update sent `false`. Task responses still return the field, with `false` only on older tasks.
- Core: `runTaskUpdate` no longer sends the task's current `dueDateFlag` back with the update.
