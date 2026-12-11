import { z } from 'zod';

export const datePatternSchema = z
  .string()
  .regex(
    /^(?:today|thisweek|prev-\d+d|next-\d+d|[^~]+~[^~]+)$/,
    'Use `today`, `thisweek`, a relative period such as `prev-7d` or `next-7d`, or two ISO 8601 timestamps separated by `~`.',
  );
