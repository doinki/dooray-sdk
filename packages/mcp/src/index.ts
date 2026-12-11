#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import packageJson from '../package.json';
import { registerCalendarTools } from './features/calendar';
import { registerMemberTools } from './features/member';
import { registerProjectTools } from './features/project';
import { registerStreamTools } from './features/stream';
import { registerTaskTools } from './features/task';
import { registerWikiTools } from './features/wiki';
import { BODY_SYNTAX_URI, registerBodySyntaxResource } from './shared/body-syntax';
import { createClient } from './shared/client';

const instructions = [
  'Each tool acts with the permissions of the account that owns the API token (the caller). Where supported, `@me` refers to that account. Use member_me to get its profile.',
  'The `ref` description lists the IDs and URLs a tool accepts. Find project and calendar IDs with project_list and calendar_list. Use wiki_project_list to find a wiki and wiki_list to find a page. To find a task by title or by a number such as `ABC/123`, use task_search.',
  'When a list returns `paging.hasNext` set to true, increment `page` to continue. Tools with an `all` option can fetch every page in one call.',
  "File paths refer to the filesystem on the MCP server host. Relative paths resolve from the server's working directory.",
  `Task and wiki bodies and comments support Dooray Markdown. See \`${BODY_SYNTAX_URI}\` for links, mentions, and formatting. Calendar event tools accept HTML bodies.`,
  'Failed tool calls set `isError`. Schema validation errors contain plain text. Handler errors contain a JSON `error` object with `code`, `message`, and an optional recovery `hint`. After a `network` or `server` error, retry a read once. Retry a write only after confirming it did not take effect. If the outcome is unclear, tell the user.',
].join('\n\n');

const server = new McpServer(
  {
    description: packageJson.description,
    name: packageJson.name,
    title: 'Dooray',
    version: packageJson.version,
  },
  { instructions },
);

const api = createClient();

registerBodySyntaxResource(server);
registerMemberTools(server, api);
registerTaskTools(server, api);
registerProjectTools(server, api);
registerWikiTools(server, api);
registerCalendarTools(server, api);
registerStreamTools(server, api);

try {
  await server.connect(new StdioServerTransport());
} catch (error) {
  console.error(error);
  process.exit(1);
}
