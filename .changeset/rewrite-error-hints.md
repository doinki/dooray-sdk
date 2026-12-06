---
'@dooray-sdk/core': patch
'@dooray-sdk/mcp': patch
---

Rewrite error hints as instructions an agent can act on.

- After a network or server error, the hint says to retry a read once and to retry a write only after confirming it did not take effect, instead of retrying unconditionally.
- Authentication and permission errors say not to retry and to tell the user.
- A ref that cannot be parsed reports why — empty, the wrong kind of URL, or a URL without an id — and which forms the tool accepts. `RefError` takes an optional `hint` for this.
