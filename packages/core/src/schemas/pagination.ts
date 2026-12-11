import { z } from 'zod';

export const DEFAULT_PAGE = 0;
export const DEFAULT_SIZE = 50;
export const MAX_SIZE = 100;

export const pageSchema = z.coerce
  .number()
  .int()
  .nonnegative()
  .default(DEFAULT_PAGE)
  .describe('Zero-based page number.');
export const sizeSchema = z.coerce
  .number()
  .int()
  .positive()
  .max(MAX_SIZE)
  .default(DEFAULT_SIZE)
  .describe('Maximum number of items to return per page.');
