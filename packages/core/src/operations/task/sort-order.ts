// Typed so that the result is one of the API's order values (`createdAt`, `-postDueAt`, …), not any string.
export function toOrder<K extends string, F extends string>(
  sort: `-${K}` | K | undefined,
  fields: Readonly<Record<K, F>>,
): `-${F}` | F | undefined {
  if (!sort) {
    return;
  }

  const desc = sort.startsWith('-');
  const field = fields[(desc ? sort.substring(1) : sort) as K];

  return desc ? `-${field}` : field;
}
