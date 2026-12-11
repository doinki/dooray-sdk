import type { DoorayApi } from '@dooray-sdk/client';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { registerCalendarBusyHoursList } from './busy-hours-list';
import { registerCalendarCreate } from './create';
import { registerCalendarEventCreate } from './event-create';
import { registerCalendarEventDelete } from './event-delete';
import { registerCalendarEventList } from './event-list';
import { registerCalendarEventRespond } from './event-respond';
import { registerCalendarEventUpdate } from './event-update';
import { registerCalendarEventView } from './event-view';
import { registerCalendarList } from './list';
import { registerCalendarView } from './view';

export function registerCalendarTools(server: McpServer, api: DoorayApi): void {
  registerCalendarList(server, api);
  registerCalendarView(server, api);
  registerCalendarCreate(server, api);
  registerCalendarEventList(server, api);
  registerCalendarEventView(server, api);
  registerCalendarEventCreate(server, api);
  registerCalendarEventUpdate(server, api);
  registerCalendarEventDelete(server, api);
  registerCalendarEventRespond(server, api);
  registerCalendarBusyHoursList(server, api);
}
