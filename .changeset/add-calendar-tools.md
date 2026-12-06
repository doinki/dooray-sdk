---
'@dooray-sdk/core': minor
'@dooray-sdk/mcp': minor
---

Add calendar operations to core and calendar tools to the MCP server.

- Core: `runCalendarList`, `runCalendarView`, `runCalendarCreate`, `runCalendarDelete`, `runCalendarEventList`, `runCalendarEventView`, `runCalendarEventCreate`, `runCalendarEventUpdate`, `runCalendarEventDelete`, and `runCalendarBusyHoursList`, along with `resolveCalendarId` and `buildCalendarEventUsers`.
- MCP: `calendar_list`, `calendar_view`, `calendar_create`, `calendar_event_list`, `calendar_event_view`, `calendar_event_create`, `calendar_event_update`, `calendar_event_delete`, and `calendar_busy_hours_list`. Calendar-scoped tools take a 19-digit calendar id as `ref`.
- Event start and end times are checked before the request: a timed event needs date-times with a timezone offset, and an all-day event needs dates with a timezone offset and must end after the day it starts.
- Updating an event keeps omitted fields, including the attendee or CC list that was not passed. It refuses edits through an invitee's copy, which the API reports as successful without changing anything, and time changes on recurring events, which the API does not apply correctly.
- Deleting an event removes only the given occurrence unless `deleteType` says otherwise; the API deletes the whole series when `deleteType` is omitted. Deleting through an invitee's copy declines the invitation, and an invitee who tries to decline a single occurrence of a recurring event gets an error that says so.
