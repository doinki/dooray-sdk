import { z } from 'zod';

import { STATUS_CLASSES, STATUS_LOCALES } from '../../constants/status';

export const statusClassSchema = z
  .enum(STATUS_CLASSES)
  .describe('Status class — `backlog` (waiting), `registered` (to do), `working` (in progress), or `closed` (done).');

export const localeNamesSchema = z
  .array(
    z.object({
      locale: z.enum(STATUS_LOCALES).describe('Locale code.'),
      name: z.string().min(1).describe('Display name for the locale.'),
    }),
  )
  .optional()
  .describe('Per-locale display names.');
