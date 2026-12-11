---
'@dooray-sdk/core': patch
'@dooray-sdk/mcp': patch
---

Rewrite the text that the MCP server shows to agents so that it is consistent and states what an agent needs to call each tool correctly: the server instructions and description, tool titles and descriptions, parameter descriptions, validation messages, the `dooray-mcp://docs/body-syntax` resource, and the error messages and hints from core. Tool names, input schemas, and annotations are unchanged.

- The body-syntax resource documents project member group mentions and what a mention in a task comment changes: it adds the member to the task's CC and, if needed, to the project, and `->` or `->>` before a mention changes the assignees when the comment is created.
- `wiki_list`, `wiki_create`, `wiki_project_file_upload`, and `wiki_project_file_download` describe `ref` as the wiki's `id` from `wiki_project_list`.
- `project_list` notes that `@me` drops the membership filter, unlike its default `me`.
