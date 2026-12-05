---
'@dooray-sdk/client': minor
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Fix task and milestone operations that did not match the live Dooray API.

- **Breaking:** `projectMilestone.update` requires `name` and `status` and accepts `null` dates; the API replaces the whole milestone and rejects partial bodies. The core operation and the `project_milestone_update` tool keep omitted fields; previously a partial update was rejected.
- **Breaking:** `projectTask.list` takes `subjects` as a single string, and so does the `search` filter of the core operation and the `task_list` tool; the API matches it as one substring of the title, not as a list.
- **Breaking:** `projectTask.setParent` returns `project.projectCategoryId` instead of `project.id`. It also accepts `parentPostId: null` to detach a task from its parent.
- **Breaking:** `version` on a task update no longer accepts `null`, which the API rejects when `body` is sent.
- Updating a task through the core operation or the `task_update` tool keeps group assignees and CCs as groups; previously they were replaced by the group's members.
- Task input types accept group recipients, optional `users` and `users.to`, an optional draft `body` and `users`, `text/plain` bodies, and `milestoneId: null` on update.
- Task type corrections: `startedAt`, `endedAt`, and `estimatedDays`; nullable `emailUser.name`; CC group members without `workflowId`; and `text/plain` bodies.
