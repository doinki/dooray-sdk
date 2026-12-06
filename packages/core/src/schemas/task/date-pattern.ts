import { z } from 'zod';

export const datePatternSchema = z
  .string()
  .regex(
    /^(?:today|thisweek|prev-\d+d|next-\d+d|[^~]+~[^~]+)$/,
    'Must be `today`, `thisweek`, `prev-Nd` or `next-Nd` (N days, e.g. `prev-7d`), or an ISO range `<start>~<end>`.',
  );
