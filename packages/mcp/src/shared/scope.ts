import { z } from 'zod';

export type CalendarScopedArgs<A> = { ref: string } & Omit<A, 'calendarId'>;

export type ProjectScopedArgs<A> = { ref: string } & Omit<A, 'projectId'>;

export type TaskScopedArgs<A> = { ref: string } & Omit<A, 'id' | 'projectId' | 'taskId'>;

export type WikiScopedArgs<A> = { ref: string } & Omit<A, 'id' | 'projectId'>;

export const calendarScopeShape = {
  ref: z.string().describe('19-digit calendar ID from calendar_list.'),
};

export const projectScopeShape = {
  ref: z
    .string()
    .describe(
      '19-digit project ID, `<projectId>/<id>` pair, or Dooray web URL for a task, Drive file, or wiki page in the project.',
    ),
};

export const taskScopeShape = {
  ref: z.string().describe('19-digit task ID, `<projectId>/<taskId>` pair, or Dooray task web URL.'),
};

export const wikiIdRef = z
  .string()
  .describe(
    '19-digit wiki ID (`id` from wiki_project_list) or `<wikiId>/<pageId>` pair. For a page URL, get `wikiId` from wiki_view.',
  );

export const wikiScopeShape = {
  ref: z.string().describe('19-digit wiki page ID, `<wikiId>/<pageId>` pair, or Dooray wiki page web URL.'),
};
