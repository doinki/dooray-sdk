---
'@dooray-sdk/client': minor
---

Fix calendar, member, wiki, and project types and behavior that did not match the live Dooray API.

- **Breaking:** `calendarEvent.create` requires `body` and `users`; the API rejects requests without them.
- **Breaking:** `member.search` requires `params`; the API rejects a search without a condition.
- **Breaking:** Task comment bodies require `mimeType`; the API rejects a body without it.
- `calendarEvent.delete` sends an empty body when none is given; the API rejects a request without one.
- `projectMemberGroup.list` returns a flat `result`; the API nests the page in an extra array.
- `wikiPage.move` returns the moved page instead of `null`.
- Type corrections: subscription calendar events without `me`; calendar event `body.mimeType` as any string or `null`; nullable recurrence rule fields; the `sso` identity provider type; a nullable wiki `parentPageId`; template group members; and `text/plain` template bodies and guides.
