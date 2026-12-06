---
'@dooray-sdk/client': minor
---

Add seven documented endpoints that were missing from the client.

- `stream.list`: the activity stream.
- `project.update`, `project.archive`, and `project.activate`: project updates, archiving, and reactivation.
- `projectMember.remove`: project member removal.
- `calendar.fetchBusyHours`: calendar busy hours.
- `wikiHook.create`: wiki hook creation.

Also correct related project types: `project.list` accepts multiple `state` and `scope` values, project members can have the `taskuser` role, and `projectMember.get` can return `null`.
