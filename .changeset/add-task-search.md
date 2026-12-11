---
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Add a task search across projects.

- Core: `runTaskSearch` lists the tasks of up to 100 projects (`projectIds`), or searches task titles (`search`) in every project the caller is a member of. It takes exactly one of the two, and rejects `updated` together with `search`, and a `search` that contains `&`, `[`, or `]`, before any request. Each space-separated word of `search` must appear in the title, in any order.
- Core: `uniqueIds`, `uniqueById`, and `MAX_ID_LIST_SIZE` in `@dooray-sdk/core/utils`.
- MCP: `task_search`. The server instructions point to it for finding a task by title or task number.
- Fix: `runTaskList` and `task_list` reject a `search` that contains `[` or `]` before any request, instead of passing on the API's 500 error, which suggested a retry.
