import { DoorayError } from '../errors/surface';

export const MAX_ID_LIST_SIZE = 100;

// Removes duplicate ids and checks that 1 to 100 remain; `noun` names them in the error, e.g. `task ids`.
export function uniqueIds(ids: readonly string[], noun: string): string[] {
  const unique = [...new Set(ids)];

  if (unique.length === 0) {
    throw new DoorayError({
      code: 'validation',
      hint: `Pass 1 to ${String(MAX_ID_LIST_SIZE)} ${noun}.`,
      message: `No ${noun} given.`,
    });
  }
  if (unique.length > MAX_ID_LIST_SIZE) {
    throw new DoorayError({
      code: 'validation',
      hint: `Split them into batches of ${String(MAX_ID_LIST_SIZE)} or fewer and call once per batch.`,
      message: `Too many ${noun}: ${String(unique.length)} (max ${String(MAX_ID_LIST_SIZE)}).`,
    });
  }

  return unique;
}

export function uniqueById<T extends { id: string }>(items: readonly T[]): T[] {
  const seen = new Set<string>();

  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);

    return true;
  });
}
