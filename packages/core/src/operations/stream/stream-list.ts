import type { DoorayApi } from '@dooray-sdk/client';
import type { StreamItem } from '@dooray-sdk/client/common';

export interface StreamListArgs {
  before?: string;
  read?: boolean;
  size?: number;
}

interface StreamListContext {
  api: DoorayApi;
  args: StreamListArgs;
}

export async function runStreamList({ api, args }: StreamListContext) {
  const { cursor, result } = await api.stream.list({
    params: { before: args.before, read: args.read, size: args.size },
  });
  // Activities of other kinds come as `unknown` items with no payload; the docs say to ignore them.
  const data: Array<Exclude<StreamItem, { type: 'unknown' }>> = result.filter((item) => item.type !== 'unknown');

  // The API can return an empty page that still has a cursor, so only a missing cursor ends the stream.
  return { cursor: cursor ?? null, data };
}
