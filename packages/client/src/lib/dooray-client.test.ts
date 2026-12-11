import { DoorayClient } from './dooray-client';
import type { CountedRestResponse } from './pagination';

function mockFetch(body: unknown) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('postPaginated', () => {
  it('sends a JSON body with page and size in the query and returns paging', async () => {
    const fetchMock = mockFetch({
      header: { isSuccessful: true, resultCode: 0, resultMessage: '' },
      result: [{ id: '1' }],
      totalCount: 3,
    });
    const client = new DoorayClient({ baseUrl: 'https://api.example.com', token: 'test' });

    const response = await client.postPaginated<{ result: Array<{ id: string }> } & CountedRestResponse>({
      body: { taskIds: ['1'] },
      params: { page: 1, size: 2 },
      path: 'project/v1/posts/logs/fetch',
    });

    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(request.method).toBe('POST');
    expect(request.url).toBe('https://api.example.com/project/v1/posts/logs/fetch?page=1&size=2');
    expect(request.headers.get('Content-Type')).toBe('application/json');
    await expect(request.json()).resolves.toEqual({ taskIds: ['1'] });
    expect(response.paging).toEqual({ hasNext: false, page: 1, size: 2, totalElements: 3 });
    expect(response.result).toEqual([{ id: '1' }]);
  });

  it('defaults to the first page of 20', async () => {
    const fetchMock = mockFetch({
      header: { isSuccessful: true, resultCode: 0, resultMessage: '' },
      result: [],
      totalCount: '45',
    });
    const client = new DoorayClient({ baseUrl: 'https://api.example.com', token: 'test' });

    const response = await client.postPaginated({ body: {}, path: 'wiki/v1/pages/comments/fetch' });

    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(new URL(request.url).search).toBe('?page=0&size=20');
    expect(response.paging).toEqual({ hasNext: true, page: 0, size: 20, totalElements: 45 });
  });
});

describe('response header', () => {
  it('reads a successful response whose resultMessage is null as an empty message', async () => {
    mockFetch({ header: { isSuccessful: true, resultCode: 0, resultMessage: null }, result: [], totalCount: 0 });
    const client = new DoorayClient({ baseUrl: 'https://api.example.com', token: 'test' });

    const response = await client.postPaginated<{ result: unknown[] } & CountedRestResponse>({
      body: { createdAt: 'today', taskIds: ['1'] },
      path: 'project/v1/posts/logs/fetch',
    });

    expect(response.header).toEqual({ isSuccessful: true, resultCode: 0, resultMessage: '' });
    expect(response.paging.totalElements).toBe(0);
  });
});
