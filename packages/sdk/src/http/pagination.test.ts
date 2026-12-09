import { describe, expect, it, vi } from 'vitest';
import { fetchAllPages } from './pagination.js';
import type { HttpClient } from './client.js';

describe('fetchAllPages', () => {
  it('returns all items from single page', async () => {
    const client = {
      get: vi.fn().mockResolvedValue({ data: [{ id: 1 }, { id: 2 }], total: 2 }),
    } as unknown as HttpClient;

    const result = await fetchAllPages<{ id: number }>(client, '/members');

    expect(result).toEqual({ data: [{ id: 1 }, { id: 2 }], total: 2 });
  });

  it('follows cursor through multiple pages', async () => {
    const client = {
      get: vi
        .fn()
        .mockResolvedValueOnce({ data: [{ id: 1 }], nextCursor: 'next-page', total: 2 })
        .mockResolvedValueOnce({ data: [{ id: 2 }] }),
    } as unknown as HttpClient;

    const result = await fetchAllPages<{ id: number }>(client, '/members');

    expect(result).toEqual({ data: [{ id: 1 }, { id: 2 }], total: 2 });
    expect((client.get as unknown as ReturnType<typeof vi.fn>).mock.calls[1][1]).toMatchObject({
      $cursorNext: 'next-page',
    });
  });

  it('uses v2 results and cursorNext, and treats $limit as a total cap', async () => {
    const get = vi
      .fn()
      .mockResolvedValueOnce({
        results: Array.from({ length: 50 }, (_, i) => i),
        cursorNext: 'next',
        rangeEnd: 50,
      })
      .mockResolvedValueOnce({ results: [50, 51, 52], cursorNext: 'unused', rangeEnd: 53 });
    const result = await fetchAllPages<number>({ get } as unknown as HttpClient, '/members', {
      $limit: 52,
      status: 'active',
    });
    expect(result.data).toHaveLength(52);
    expect(result.data.at(-1)).toBe(51);
    expect(get.mock.calls.map((c) => c[1])).toEqual([
      { $limit: 50, status: 'active' },
      { $limit: 2, status: 'active', $cursorNext: 'next' },
    ]);
  });

  it('returns a one-row sample without fetching a second page', async () => {
    const get = vi.fn().mockResolvedValue({ results: [1], cursorNext: 'next' });
    expect(
      (await fetchAllPages({ get } as unknown as HttpClient, '/members', { $limit: 1 })).data,
    ).toEqual([1]);
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('rejects an unrecognized envelope rather than reporting an empty organization', async () => {
    const get = vi.fn().mockResolvedValue({ unexpected: [] });
    await expect(fetchAllPages({ get } as unknown as HttpClient, '/members')).rejects.toThrow(
      'Unexpected list response',
    );
  });

  it('rejects a repeated cursor', async () => {
    const get = vi.fn().mockResolvedValue({ results: [1], cursorNext: 'same' });
    await expect(fetchAllPages({ get } as unknown as HttpClient, '/members')).rejects.toThrow(
      'repeated',
    );
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('handles array responses', async () => {
    const client = {
      get: vi.fn().mockResolvedValue([{ id: 1 }, { id: 2 }]),
    } as unknown as HttpClient;

    const result = await fetchAllPages<{ id: number }>(client, '/members');

    expect(result).toEqual({ data: [{ id: 1 }, { id: 2 }], total: undefined });
  });

  it('fails explicitly when the page budget would truncate the result', async () => {
    const client = {
      get: vi
        .fn()
        .mockResolvedValueOnce({ data: [{ id: 1 }], nextCursor: 'page-2' })
        .mockResolvedValueOnce({ data: [{ id: 2 }], nextCursor: 'page-3' })
        .mockResolvedValueOnce({ data: [{ id: 3 }] }),
    } as unknown as HttpClient;

    await expect(fetchAllPages(client, '/members', {}, 2)).rejects.toThrow('More than 2 pages');
    expect(client.get).toHaveBeenCalledTimes(2);
  });
});
