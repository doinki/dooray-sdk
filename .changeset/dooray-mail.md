---
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Add mail support: list IMAP mailboxes, search one with cursor paging and unseen/from/subject/since filters, read a message by `ref` with a body preview (HTML converted to Markdown, or the HTML source with `format: "html"`) and attachment metadata, and send plain-text mail over SMTP to multiple To and CC recipients. The MCP server registers the optional `mail_*` tools when both `DOORAY_MAIL_USER` and `DOORAY_MAIL_PASSWORD` are set; `DOORAY_TOKEN` is still required.
