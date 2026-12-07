---
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Add the activity stream to core and the MCP server.

- Core: `runStreamList`, which returns `{ cursor, data }`. `cursor` is `null` only when the API omits it on the last response; a page can be empty and still have a `cursor`. Items of type `unknown`, which carry no payload, are left out of `data`.
- MCP: `stream_list`, which lists the caller's activity stream from the last two weeks, newest first. It pages by cursor instead of `page`: keep passing the returned `cursor` as `before`, even when `data` is empty, until `cursor` is `null`. `size` defaults to 20 and accepts up to 200. `before` must be a 19-digit nanosecond Unix timestamp, because the API answers millisecond and second timestamps with a response that looks like the end of the stream. `read: true` returns only read items, while `read: false` can leave out unread task and wiki items.
