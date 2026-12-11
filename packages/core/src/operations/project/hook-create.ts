import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectHookEvent, TaskHookEvent, TaskHookOption } from '@dooray-sdk/client/project';

import { PROJECT_EVENTS, TASK_EVENTS } from '../../constants/project-hook';
import { DoorayError } from '../../errors/surface';

export interface HookCreateArgs {
  embedInlineImages?: boolean;
  events: Array<ProjectHookEvent | TaskHookEvent>;
  includeBody?: boolean;
  projectId: string;
  url: string;
}

interface ProjectHookCreateContext {
  api: DoorayApi;
  args: HookCreateArgs;
}

const PROJECT_EVENT_SET: ReadonlySet<string> = new Set(PROJECT_EVENTS);
const TASK_EVENT_SET: ReadonlySet<string> = new Set(TASK_EVENTS);

export async function runProjectHookCreate({ api, args }: ProjectHookCreateContext) {
  const { embedInlineImages, events, includeBody, projectId, url } = args;

  if (events.length === 0) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Pass at least one event.',
      message: 'No events to subscribe to.',
    });
  }

  const unknown = events.filter((event) => !PROJECT_EVENT_SET.has(event) && !TASK_EVENT_SET.has(event));
  if (unknown.length > 0) {
    throw new DoorayError({
      code: 'validation',
      hint: `Use only these events: ${[...TASK_EVENTS, ...PROJECT_EVENTS].join(', ')}.`,
      message: `Unknown events: ${unknown.join(', ')}.`,
    });
  }

  const taskEvents = events.filter((event): event is TaskHookEvent => TASK_EVENT_SET.has(event));
  const projectEvents = events.filter((event): event is ProjectHookEvent => PROJECT_EVENT_SET.has(event));

  // Each endpoint drops the other kind's events without an error, so a mixed list would create a hook that misses some.
  if (taskEvents.length > 0 && projectEvents.length > 0) {
    throw new DoorayError({
      code: 'validation',
      hint: 'Create one hook for the task events (`post*`) and another for the project events.',
      message: 'Cannot subscribe to task events and project events in one hook.',
    });
  }

  if (projectEvents.length > 0) {
    if (includeBody === true || embedInlineImages === true) {
      throw new DoorayError({
        code: 'validation',
        hint: 'Omit `includeBody` and `embedInlineImages` or set both to false.',
        message: '`includeBody` and `embedInlineImages` do not apply to project events.',
      });
    }

    const { result } = await api.projectHook.create({ body: { sendEvents: projectEvents, url }, path: { projectId } });

    return { data: { id: result.id, type: 'project' as const } };
  }

  // Without `option`, the API uses `include: true` and `embedInlineImage: false`. The docs don't say what a partial
  // `option.body` does, so a flag the caller left out is sent with that default.
  const option: TaskHookOption | undefined =
    includeBody === undefined && embedInlineImages === undefined
      ? undefined
      : { body: { embedInlineImage: embedInlineImages ?? false, include: includeBody ?? true } };

  const { result } = await api.projectTaskHook.create({
    body: { option, sendEvents: taskEvents, url },
    path: { projectId },
  });

  return { data: { id: result.id, type: 'task' as const } };
}
