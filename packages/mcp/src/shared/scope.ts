import { z } from 'zod';

export type CalendarScopedArgs<A> = { ref: string } & Omit<A, 'calendarId'>;

export type ProjectScopedArgs<A> = { ref: string } & Omit<A, 'projectId'>;

export type TaskScopedArgs<A> = { ref: string } & Omit<A, 'id' | 'projectId' | 'taskId'>;

export type WikiScopedArgs<A> = { ref: string } & Omit<A, 'id' | 'projectId'>;

export const calendarScopeShape = {
  ref: z.string().describe('The calendar — its 19-digit id; from calendar_list.'),
};

export const projectScopeShape = {
  ref: z
    .string()
    .describe(
      'The project — its 19-digit id, a `<projectId>/<id>` pair, or a Dooray task, drive, or wiki URL (a pair or URL resolves to its project).',
    ),
};

export const taskScopeShape = {
  ref: z.string().describe('A 19-digit task ID, a `<projectId>/<taskId>` pair, or a Dooray task web URL.'),
};

export const wikiScopeShape = {
  ref: z
    .string()
    .describe('The wiki page — its 19-digit id, a `<projectId>/<pageId>` pair, or a Dooray wiki page URL.'),
};
