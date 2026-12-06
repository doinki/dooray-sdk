---
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Stop exposing `dueDateFlag`, a task field the Dooray API marks for removal.

- **Breaking:** The core task create and update operations and the `task_create` and `task_update` tools no longer accept `dueDateFlag`. Pass `dueDate` alone; creating a task no longer sends the flag, and updating a task keeps its current value.
- The `dueDate` descriptions of `task_create` and `task_update` ask for an ISO 8601 date-time with a timezone offset.
