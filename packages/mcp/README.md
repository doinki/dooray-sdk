# @dooray-sdk/mcp

The [Dooray](https://dooray.com) MCP server lets AI agents manage projects, tasks, wikis, and calendars, read and send mail, look up members, and view recent activity. It runs over stdio on top of `@dooray-sdk/core` and `@dooray-sdk/client`.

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

| Variable               | Required | Default                  | Description                                                   |
| ---------------------- | -------- | ------------------------ | ------------------------------------------------------------- |
| `DOORAY_TOKEN`         | Yes      | —                        | Dooray personal API token                                     |
| `DOORAY_BASE_URL`      | No       | `https://api.dooray.com` | API endpoint to use                                           |
| `DOORAY_MAIL_USER`     | No       | —                        | Full email address for IMAP/SMTP login and the sender address |
| `DOORAY_MAIL_PASSWORD` | No       | —                        | Mail password for IMAP/SMTP                                   |

Other endpoints: `https://api.gov-dooray.com`, `https://api.gov-dooray.co.kr`, `https://api.dooray.co.kr`.

The server fails to start if `DOORAY_TOKEN` is missing or blank. The `mail_*` tools are registered only when both `DOORAY_MAIL_USER` and `DOORAY_MAIL_PASSWORD` are set; they connect over TLS to `imap.dooray.com:993` and `smtp.dooray.com:465`.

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

Tools are named `<entity>_<verb>` and share a common set of verbs: `_list` (browse), `_view` (read one), and `_create` / `_update` / `_delete` (write). Project-, task-, wiki-, and calendar-scoped tools and `mail_view` take a single `ref` (see [References](#references)).

- **`mail_*`** — list mailboxes, list and filter message headers (newest first, default `INBOX`), view a message and its attachment metadata, send plain-text mail with optional CC (see [Mail](#mail))
- **`member_*`** — current user, search, view
- **`project_*`** — list, view, create, check name; members and member groups; milestones; statuses; tags; templates; categories; email addresses; hooks
- **`task_*`** — list, view, create, update, close, move, set parent / status / assignee status; comments; file attachments
- **`wiki_*`** — list wikis and pages, view, create, update, delete, move; comments; file attachments; shared links
- **`calendar_*`** — list, view, create; events; busy hours
- **`stream_list`** — list the caller's activity from the past two weeks

## References

Project-, task-, and wiki-scoped tools use a single `ref` argument:

- a 19-digit Dooray id
- a `<projectId>/<id>` pair
- a Dooray URL

Each tool's `ref` description identifies its scope. For example, `task_list` and `task_create` take a project reference, while `task_view` takes a task reference. On project-scoped tools, a task, drive, or wiki URL resolves to its owning project. Use `project.id` from `wiki_project_list` to list wiki pages and a page ID to read one.

Calendar-scoped tools take a 19-digit calendar ID as `ref`. Use `calendarIds` to filter `calendar_event_list`. To view, edit, or delete a listed event, pass its `id` and use its `calendar.id` as `ref`. When deleting, choose the organizer's copy to delete the event or the invitee's copy to decline the invitation.

`mail_view` takes the `ref` of a message as returned by `mail_list` (`<mailbox>/<uidValidity>/<uid>`); it does not accept Dooray ids or URLs.

## Mail

- `mail_mailbox_list` returns the mailboxes of the account, each with its `path` and, for a system mailbox, a `specialUse` role such as `\Sent` or `\Trash`. Pass a `path` to `mail_list` as `mailbox`; paths are case-sensitive, and a path that does not exist is reported as `Mailbox not found.`
- `mail_list` returns up to `size` (1–100) message headers, newest first, each with a `ref`. Filter with `unseen`, `from`, `subject`, and `since` (`YYYY-MM-DD`). When more matches remain, the result includes `nextCursor`; pass it as `before` to fetch older messages.
- `mail_view` takes a `ref` from `mail_list`. It keeps the read flag unchanged and returns headers, a `body` preview of the first inline text part, and `attachments` metadata (`filename`, `size`, `type`) — attachments cannot be downloaded. The body is plain text when available, otherwise HTML converted to Markdown — data tables become tables, layout tables are unwrapped, and images are reduced to their alt text; `type` keeps the original MIME type. Pass `format: "html"` to get the HTML source instead, which is several times larger. The preview is capped at 256 KiB, and `body.truncated` flags a possibly incomplete preview. If the mailbox changed since listing, list it again.
- `mail_send` takes `to`, `subject`, `text`, and an optional `cc`, and returns the message ID with the addresses SMTP accepted and rejected. Cancelling the call stops a pending send; if it races with server acceptance, check delivery before resending.

## Resources

- `dooray-mcp://docs/body-syntax` — Dooray-flavored Markdown extensions for task and wiki bodies and comments (task links, mentions, callouts, layouts, embeds). Each body-accepting tool's `body` description points here.
