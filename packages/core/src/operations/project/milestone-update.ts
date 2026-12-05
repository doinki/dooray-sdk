import type { DoorayApi } from '@dooray-sdk/client';

import type { MilestoneState } from '../../constants/milestone';

export interface MilestoneUpdateArgs {
  endDate?: string;
  id: string;
  name?: string;
  projectId: string;
  startDate?: string;
  state?: MilestoneState;
}

interface ProjectMilestoneUpdateContext {
  api: DoorayApi;
  args: MilestoneUpdateArgs;
}

export async function runProjectMilestoneUpdate(context: ProjectMilestoneUpdateContext) {
  const {
    api,
    args: { endDate, id, name, projectId, startDate, state },
  } = context;

  const path = { milestoneId: id, projectId };
  // The API replaces the whole milestone, so unchanged fields are resent as is.
  const { result: current } = await api.projectMilestone.get({ path });

  await api.projectMilestone.update({
    body: {
      endedAt: endDate ?? current.endedAt ?? null,
      name: name ?? current.name,
      startedAt: startDate ?? current.startedAt ?? null,
      status: state ?? current.status,
    },
    path,
  });

  return { data: { id } };
}
