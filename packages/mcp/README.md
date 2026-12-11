# @dooray-sdk/mcp

The [Dooray](https://dooray.com) MCP server lets AI agents manage projects, tasks, wikis, and calendars, look up members, and view recent activity. It runs over stdio on top of `@dooray-sdk/core` and `@dooray-sdk/client`.

## Run

```sh
npx -y @dooray-sdk/mcp@latest
```

## Requirements

- Node.js 22.12 or later
- A Dooray personal API token
- An MCP client that supports stdio servers

## Configuration

The server is configured with environment variables:

| Variable          | Required | Default                  | Description               |
| ----------------- | -------- | ------------------------ | ------------------------- |
| `DOORAY_TOKEN`    | Yes      | —                        | Dooray personal API token |
| `DOORAY_BASE_URL` | No       | `https://api.dooray.com` | API endpoint to use       |

Other endpoints: `https://api.gov-dooray.com`, `https://api.gov-dooray.co.kr`, `https://api.dooray.co.kr`.

## MCP Client Setup

To use a different endpoint, pass `DOORAY_BASE_URL` alongside `DOORAY_TOKEN` in any of the setups below.

### Claude Code

```sh
claude mcp add dooray -e DOORAY_TOKEN=your-dooray-api-token -- npx -y @dooray-sdk/mcp@latest
```

The server is added to the current project only. Add `-s user` to make it available in every project.

### Codex

```sh
codex mcp add dooray --env DOORAY_TOKEN=your-dooray-api-token -- npx -y @dooray-sdk/mcp@latest
```

The entry is written to `~/.codex/config.toml`.

### Other Clients

Add a stdio server entry to your MCP client configuration:

```json
{
  "mcpServers": {
    "dooray": {
      "command": "npx",
      "args": ["-y", "@dooray-sdk/mcp@latest"],
      "env": {
        "DOORAY_TOKEN": "your-dooray-api-token"
      }
    }
  }
}
```

## Tools

Tools are named `<entity>_<verb>` and share a common set of verbs: `_list` (browse), `_view` (read one), and `_create` / `_update` / `_delete` (write). Project-, task-, wiki-, and calendar-scoped tools take a `ref` (see [References](#references)).

- **`member_*`** — current user, search, view
- **`project_*`** — list, view, create, check name; members and member groups; milestones; statuses; tags; templates; categories; email addresses; hooks
- **`task_*`** — list, search across projects, view, create, update, close, move, set parent / status / assignee status; comments, also across tasks; file attachments
- **`wiki_*`** — list wikis and pages, view, create, update, delete, move; comments, also across pages; file attachments; shared links
- **`calendar_*`** — list, view, create; events and invitation responses; busy hours
- **`stream_list`** — list the caller's activity from the past two weeks

## References

Project-, task-, and wiki-scoped tools use a single `ref` argument:

- a 19-digit Dooray ID
- an ID pair, such as `<projectId>/<taskId>` or `<wikiId>/<pageId>`
- a Dooray URL

Each tool's `ref` description identifies its scope. For example, `task_list` and `task_create` take a project reference, while `task_view` takes a task reference. `task_comment_search` and `wiki_comment_search` take `refs`, a list of 1 to 100 task or wiki page references. On project-scoped tools, a task, Drive, or wiki URL resolves to its owning project.

Use `wiki_project_list` to find a wiki by name or owning project (`project.id`). Pass the wiki's `id` to `wiki_list` to list its pages, or to `wiki_move` as `targetProjectId` for a cross-wiki move. To read one page, pass its page ID to `wiki_view`.

Calendar-scoped tools take a 19-digit calendar ID as `ref`. Use `calendarIds` to filter `calendar_event_list`. To view, edit, delete, or respond to a listed event, pass its `id` and use its `calendar.id` as `ref`. When deleting, choose the organizer's copy to delete the event or the invitee's copy to decline the invitation.

## Resources

- `dooray-mcp://docs/body-syntax` documents Dooray Markdown for task and wiki bodies and comments, including links, mentions, callouts, layouts, and embeds.
