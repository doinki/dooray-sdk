---
'@dooray-sdk/client': minor
---

Paginate drive and contact lists to match the live Dooray API.

- `driveFile.list` is paginated and returns `paging`.
- `driveSharedLink.list` is paginated and returns `paging`; the API returns 20 links per page by default.
- `contact.search` accepts `params` for pagination.
- The drive file subtype for videos is `video` (previously `movie`).
