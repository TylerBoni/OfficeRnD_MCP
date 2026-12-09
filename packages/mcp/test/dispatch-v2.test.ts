import { expect, it, vi, afterEach } from 'vitest';
import { RESOURCES, OfficeRnDClient } from '@officernd/sdk';
import { buildTools } from '../src/server.js';

afterEach(() => vi.unstubAllGlobals());

it('dispatches each generic handler using its declared v2 verb and encoded route', async () => {
  // All traffic, including token acquisition and writes, terminates in this fixture.
  const answered: { method: string; path: string; body?: string }[] = [];
  let data: unknown = {};
  vi.stubGlobal('fetch', async (input: string, init: RequestInit) => {
    const url = new URL(input);
    if (url.origin === 'https://identity.officernd.com')
      return Response.json({ access_token: 'test', expires_in: 3600 });
    answered.push({
      method: init.method!,
      path: url.pathname,
      body: init.body as string | undefined,
    });
    return Response.json(data);
  });
  const client = new OfficeRnDClient({
    clientId: 'test',
    clientSecret: 'test',
    apiVersion: 'v2',
    organizationSlug: 'fixture',
    logLevel: 'silent',
  });
  const registered = new Map(buildTools({ current: client }).map((t) => [t.name, t]));
  for (const r of RESOURCES)
    for (const op of r.operations) {
      const c = r.contracts[op]!;
      const args: Record<string, unknown> = {};
      const path = c.path.replace(/\{(\w+)\}/g, (_, k: string) => {
        args[k] = 'test ' + k;
        return encodeURIComponent(String(args[k]));
      });
      if (c.body) args.data = {};
      if (c.requireQuery?.length)
        args[['count', 'list'].includes(op) ? 'filters' : 'query'] = Object.fromEntries(
          c.requireQuery.map((k) => [k, 'test']),
        );
      if (op === 'list') args.limit = 1;
      data =
        op === 'list'
          ? { results: [{ _id: 'one' }], cursorNext: null }
          : op === 'count'
            ? { total: 4 }
            : { _id: 'returned' };
      answered.length = 0;
      const out = await registered.get(c.name)!.handler(args);
      expect(answered, c.name).toEqual([
        {
          method: c.method,
          path: '/api/v2/organizations/fixture' + path,
          body: c.body ? '{}' : undefined,
        },
      ]);
      if (op === 'list') expect(out, c.name).toEqual([{ _id: 'one' }]);
      if (op === 'count') expect(out, c.name).toEqual({ count: 4 });
    }
});
