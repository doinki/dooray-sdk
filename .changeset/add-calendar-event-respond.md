---
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Respond to calendar event invitations, and make the invitation mail optional.

- Core: `runCalendarEventRespond` and `CALENDAR_EVENT_RESPONSE_STATUSES` respond to an event invitation with `accepted`, `tentative`, or `declined`. The 403 that the API returns to a member who is neither an attendee nor a CC member (`POLICY_FORBIDDEN_ERROR`) becomes a validation error that explains who can respond; other 403 errors keep their usual handling.
- MCP: `calendar_event_respond`, marked destructive because a response replaces the previous one.
- `sendMail` on `CalendarEventCreateArgs`, `CalendarEventUpdateArgs`, `calendar_event_create`, and `calendar_event_update`: set it to `false` to skip the mail to attendees.
