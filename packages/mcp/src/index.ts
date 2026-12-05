#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import packageJson from '../package.json';
import { registerCalendarTools } from './features/calendar';
import { registerMailTools } from './features/mail';
import { registerMemberTools } from './features/member';
import { registerProjectTools } from './features/project';
import { registerStreamTools } from './features/stream';
import { registerTaskTools } from './features/task';
import { registerWikiTools } from './features/wiki';
import { BODY_SYNTAX_URI, registerBodySyntaxResource } from './shared/body-syntax';
import { createClient } from './shared/client';
import { readMailAuth } from './shared/mail-auth';

const instructions = [
  "Caller: the account that owns the server's API token. Every call acts as that account and can see and change only what it can. Where a parameter accepts `@me`, it means the caller; member_me returns the caller's profile.",
  '',
  'Tools: named `<entity>_<verb>` — shared verbs are `_list` (browse), `_view` (read one), and `_create` / `_update` / `_delete` (write).',
  '- `mail_*` — list mailboxes, list and read messages, or send email. Registered only when both `DOORAY_MAIL_USER` and `DOORAY_MAIL_PASSWORD` are set; these tools act as the `DOORAY_MAIL_USER` mailbox, not the API token account.',
  '- `member_*` — people in the tenant.',
  '- `project_*` — projects and their statuses, milestones, tags, members, templates, inbound emails, and webhooks.',
  '- `task_*` — tasks and their comments and attachments.',
  '- `wiki_*` — wiki pages and their comments, attachments, and shared links.',
  "- `calendar_*` — calendars and their events, and members' busy hours.",
  "- `stream_list` — view the caller's recent activity across Dooray.",
  '',
  'Refs: most tools take a `ref` that names the project, task, wiki page, or calendar to act on; each `ref` description lists the forms it accepts. A name or task number is not a ref: look up the id first with project_list, task_list, wiki_list, or calendar_list.',
  '',
  'For lists that accept `page` and `size`, request the next page while `paging.hasNext` is true, or pass `all` where the tool offers it. For `stream_list`, pass the returned `cursor` as `before`.',
  '',
  "Files: file tools read from and write to the server host's filesystem, not the agent's own.",
  '',
  `Bodies: task/wiki bodies and comments render Dooray-flavored Markdown; its extensions are documented in the ${BODY_SYNTAX_URI} resource. Calendar event bodies are HTML.`,
  '',
  'Failed calls set `isError`. Schema errors give a plain-text message. Other errors return `{error: {code, hint, message}}`. Follow the hint. After a network or server error, retry a read once. Retry a write only after confirming it did not take effect. If the outcome is unclear, tell the user.',
].join('\n');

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

const mailAuth = readMailAuth();
if (mailAuth) {
  registerMailTools(server, mailAuth);
}

try {
  await server.connect(new StdioServerTransport());
} catch (error) {
  console.error(error);
  process.exit(1);
}
