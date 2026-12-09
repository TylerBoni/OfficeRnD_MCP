import type { HttpClient } from './client.js';

export interface PaginatedResult<T> {
  data: T[];
  total?: number;
}

interface RawPageResponse<T> {
  results?: T[];
  cursorNext?: string | null;
  // Legacy integrations can return an array or a data envelope.
  data?: T[];
  nextCursor?: string | null;
  $cursorNext?: string | null;
  total?: number;
}

/** $limit bounds the total returned by the SDK. The API caps each request at 50. */
export async function fetchAllPages<T>(
  client: HttpClient,
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
  maxPages = 100,
): Promise<PaginatedResult<T>> {
  const { $limit, ...query } = params;
  const limit = $limit === undefined ? Infinity : Number($limit);
  if ($limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
    throw new Error('$limit must be a positive integer');
  }
  if (!Number.isSafeInteger(maxPages) || maxPages < 1) throw new Error('Invalid page budget');

  const data: T[] = [];
  let total: number | undefined;
  const seen = new Set<string>();
  if (typeof query.$cursorNext === 'string') seen.add(query.$cursorNext);
  for (let page = 0; page < maxPages; page++) {
    const remaining = limit - data.length;
    const response = await client.get<RawPageResponse<T> | T[]>(path, {
      ...query,
      $limit: Math.min(50, remaining),
    });

    const items = Array.isArray(response) ? response : (response?.results ?? response?.data);
    if (!Array.isArray(items)) throw new Error(`Unexpected list response for ${path}`);
    data.push(...items.slice(0, remaining));
    if (Array.isArray(response)) return { data, total };
    total ??= response.total;
    const cursor = response.cursorNext ?? response.nextCursor ?? response.$cursorNext;
    if (data.length === limit || cursor == null || cursor === '') return { data, total };
    if (typeof cursor !== 'string' || seen.has(cursor)) {
      throw new Error(`Invalid or repeated pagination cursor for ${path}`);
    }
    seen.add(cursor);
    delete query.$cursorPrev;
    query.$cursorNext = cursor;
  }
  throw new Error(`More than ${maxPages} pages for ${path}. Specify a limit or narrower filters.`);
}
