---
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Add comment searches across tasks and wiki pages.

- Core: `runTaskCommentSearch` and `runWikiCommentSearch` list the comments created in a time range on up to 100 tasks or wiki pages as one list, and `commentCreatedSchema` validates the range. The task search returns comments only, without the system events that the task comment list includes. With `all`, a comment repeated on a later page is dropped.
- MCP: `task_comment_search` and `wiki_comment_search`, which take a list of task or wiki page refs as `refs`.
