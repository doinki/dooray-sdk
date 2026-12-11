import { z } from 'zod';

// A start is required, and `next-Nd` is left out: it finds no past comments, and the wiki endpoint does not support it.
// The wiki endpoint also rejects `prev-0d`.
export const commentCreatedSchema = z
  .string()
  .regex(
    /^(?:today|thisweek|prev-[1-9]\d*d|[^~]+~[^~]*)$/,
    'Use `today`, `thisweek`, or `prev-Nd` with a positive day count (such as `prev-7d`). For an explicit range, use `<start>~` or `<start>~<end>` with ISO 8601 timestamps.',
  );
