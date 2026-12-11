import type { DoorayApi } from '@dooray-sdk/client';
import type { ProjectHookEvent, TaskHookEvent } from '@dooray-sdk/client/project';

import type { PROJECT_EVENTS, TASK_EVENTS } from '../../constants/project-hook';
import type { HookCreateArgs } from './hook-create';
import { runProjectHookCreate } from './hook-create';

const header = { isSuccessful: true, resultCode: 0, resultMessage: '' };

const target = { projectId: '1', url: 'https://example.com/hook' };

function fakeApi() {
  const projectCreate = vi.fn<DoorayApi['projectHook']['create']>().mockResolvedValue({ header, result: { id: '10' } });
  const taskCreate = vi
    .fn<DoorayApi['projectTaskHook']['create']>()
    .mockResolvedValue({ header, result: { id: '20' } });
  const api = {
    projectHook: { create: projectCreate },
    projectTaskHook: { create: taskCreate },
  } as unknown as DoorayApi;

  return { api, projectCreate, taskCreate };
}

test('creates a task hook with the body options for task events', async () => {
  const { api, projectCreate, taskCreate } = fakeApi();

  await expect(
    runProjectHookCreate({
      api,
      args: { ...target, embedInlineImages: false, events: ['postCreated', 'postCommentCreated'], includeBody: true },
    }),
  ).resolves.toStrictEqual({ data: { id: '20', type: 'task' } });
  expect(taskCreate).toHaveBeenCalledExactlyOnceWith({
    body: {
      option: { body: { embedInlineImage: false, include: true } },
      sendEvents: ['postCreated', 'postCommentCreated'],
      url: target.url,
    },
    path: { projectId: '1' },
  });
  expect(projectCreate).not.toHaveBeenCalled();
});

test.for<[string, Partial<HookCreateArgs>, { embedInlineImage: boolean; include: boolean }]>([
  ['includeBody', { includeBody: false }, { embedInlineImage: false, include: false }],
  ['embedInlineImages', { embedInlineImages: true }, { embedInlineImage: true, include: true }],
])('fills the body flag left out next to %s with its documented default', async ([, flags, body]) => {
  const { api, taskCreate } = fakeApi();

  await runProjectHookCreate({ api, args: { ...target, events: ['postCreated'], ...flags } });

  expect(taskCreate.mock.calls[0]?.[0].body.option).toStrictEqual({ body });
});

test('knows every event the client defines', () => {
  expectTypeOf<(typeof TASK_EVENTS)[number]>().toEqualTypeOf<TaskHookEvent>();
  expectTypeOf<(typeof PROJECT_EVENTS)[number]>().toEqualTypeOf<ProjectHookEvent>();
});

test('creates a task hook for task events the docs leave out', async () => {
  const { api, projectCreate, taskCreate } = fakeApi();

  await runProjectHookCreate({ api, args: { ...target, events: ['postFileCreated', 'postDeleted'] } });

  expect(taskCreate.mock.calls[0]?.[0].body.sendEvents).toStrictEqual(['postFileCreated', 'postDeleted']);
  expect(projectCreate).not.toHaveBeenCalled();
});

test('leaves out the task hook option when no body option is given', async () => {
  const { api, taskCreate } = fakeApi();

  await runProjectHookCreate({ api, args: { ...target, events: ['postWorkflowChanged'] } });

  expect(taskCreate.mock.calls[0]?.[0].body.option).toBeUndefined();
});

test('creates a project hook without options for project events', async () => {
  const { api, projectCreate, taskCreate } = fakeApi();

  await expect(
    runProjectHookCreate({
      api,
      args: { ...target, embedInlineImages: false, events: ['stateChanged', 'wikiUseFlagChanged'], includeBody: false },
    }),
  ).resolves.toStrictEqual({ data: { id: '10', type: 'project' } });
  expect(projectCreate).toHaveBeenCalledExactlyOnceWith({
    body: { sendEvents: ['stateChanged', 'wikiUseFlagChanged'], url: target.url },
    path: { projectId: '1' },
  });
  expect(taskCreate).not.toHaveBeenCalled();
});

test.for<[string, Partial<HookCreateArgs>, string]>([
  ['no events', { events: [] }, 'No events to subscribe to.'],
  ['an unknown event', { events: ['postCreated', 'nope' as never] }, 'Unknown events: nope.'],
  [
    'task and project events together',
    { events: ['postCreated', 'memberChanged'] },
    'Cannot subscribe to task events and project events in one hook.',
  ],
  [
    'includeBody for project events',
    { events: ['codeChanged'], includeBody: true },
    '`includeBody` and `embedInlineImages` do not apply to project events.',
  ],
  [
    'embedInlineImages for project events',
    { embedInlineImages: true, events: ['codeChanged'] },
    '`includeBody` and `embedInlineImages` do not apply to project events.',
  ],
])('rejects %s before any request', async ([, changes, message]) => {
  const { api, projectCreate, taskCreate } = fakeApi();

  await expect(runProjectHookCreate({ api, args: { ...target, events: [], ...changes } })).rejects.toThrow(message);
  expect(projectCreate).not.toHaveBeenCalled();
  expect(taskCreate).not.toHaveBeenCalled();
});
