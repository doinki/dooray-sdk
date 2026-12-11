import { commentCreatedSchema } from './created';

test.for([
  'today',
  'thisweek',
  'prev-7d',
  '2026-12-01T00:00:00+09:00~',
  '2026-12-01T00:00:00+09:00~2026-12-02T00:00:00+09:00',
])('accepts %s', (value) => {
  expect(commentCreatedSchema.safeParse(value).success).toBe(true);
});

test.for(['next-7d', 'prev-0d', '~2026-12-02T00:00:00+09:00', '', 'yesterday', 'a~b~c'])('rejects %s', (value) => {
  expect(commentCreatedSchema.safeParse(value).success).toBe(false);
});
