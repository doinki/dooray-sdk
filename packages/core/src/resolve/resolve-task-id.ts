import { RefError } from './errors';
import { parseIdRef } from './parse-id-ref';
import { parseUrlRef } from './parse-url-ref';
import { tryParseUrl } from './ref-format';

export interface ResolvedTaskId {
  id: string;
  projectId?: string;
}

export function resolveTaskId({ id, ref }: { id?: string; ref?: string }): ResolvedTaskId {
  const explicitId = id?.trim();
  if (explicitId) {
    return { id: explicitId };
  }

  const trimmed = ref?.trim();
  if (!trimmed) {
    throw new RefError(
      trimmed,
      'The ref is empty. Pass a 19-digit task ID, a `<projectId>/<taskId>` pair, or a Dooray task web URL.',
    );
  }

  const url = tryParseUrl(trimmed);
  return url ? resolveTaskIdFromUrl({ ref: trimmed, url }) : resolveTaskIdFromNumeric(trimmed);
}

function resolveTaskIdFromNumeric(ref: string): ResolvedTaskId {
  const data = parseIdRef(ref);

  return data.kind === 'numeric-pair' ? { id: data.id, projectId: data.projectId } : { id: data.id };
}

function resolveTaskIdFromUrl({ ref, url }: { ref: string; url: URL }): ResolvedTaskId {
  const data = parseUrlRef(url);

  if (data.type !== 'task') {
    throw new RefError(
      ref,
      'The URL is not a task URL. Pass a 19-digit task ID, a `<projectId>/<taskId>` pair, or a Dooray task web URL.',
    );
  }
  if (!data.id) {
    throw new RefError(
      ref,
      'The URL has no task ID. Pass a 19-digit task ID, a `<projectId>/<taskId>` pair, or a Dooray task web URL that includes the task ID.',
    );
  }

  return data.projectId ? { id: data.id, projectId: data.projectId } : { id: data.id };
}
