---
'@dooray-sdk/client': minor
---

Fix response handling that did not match the live Dooray API.

- **Breaking:** Integers outside the safe integer range, such as the IDs returned by `messengerMessage.sendDirect`, are kept as exact strings instead of rounded numbers.
- **Breaking:** `resource.listReservable` requires `resourceCategoryId`.
- Reservation lists no longer report `NaN` totals when the API omits `totalCount`.
- Errors whose header contains only `resultMessage` keep the server's message.
- `messengerMessage.sendDirect` accepts `channelType`.
