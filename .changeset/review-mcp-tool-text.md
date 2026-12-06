---
'@dooray-sdk/core': patch
'@dooray-sdk/mcp': patch
---

Review the MCP server's tool descriptions, parameter descriptions, annotations, and instructions against the live Dooray API.

- Correct descriptions that contradicted the API: `wiki_delete` keeps child pages and moves them up under the parent, `project_milestone_delete` fails while tasks are assigned to the milestone, `task_move` clears the milestone and tags, `project_status_update` keeps omitted fields, `project_list` lists both scopes by default, and `wiki_comment_list` returns the newest comment first.
- Document behavior agents could not discover: `project_check_name` fails with a validation error naming the cause, `project_member_add` always returns a `null` id, `project_member_view` returns `null` for a member who never belonged to the project, `project_status_create` returns no status id, and webhooks cannot be listed or deleted.
- Mark tools that replace lists or overwrite state as destructive, mark file downloads as not idempotent, and mark `project_email_create` as open-world.
- Say that file paths refer to the server host and that a download's directory must already exist.
- The server instructions explain who the caller is, that a name or task number is not a `ref`, how to page through lists, and when to retry after an error.
- The body syntax resource documents inline images in wiki pages.
