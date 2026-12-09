import { afterEach, expect, it, vi } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { OfficeRnDClient } from '@officernd/sdk';
import { createServer } from './server.js';

afterEach(() => vi.unstubAllGlobals());

it('returns real v2 shapes through MCP, including page two, a total and locations', async () => {
  const seen: string[] = [];
  vi.stubGlobal('fetch', async (input: string, options: RequestInit) => {
    const url = new URL(input);
    if (url.toString() === 'https://identity.officernd.com/oauth/token') {
      return Response.json({ access_token: 'fixture', token_type: 'Bearer', expires_in: 3600 });
    }
    expect(options.method).toBe('GET');
    expect(url.origin).toBe('https://app.officernd.com');
    const path = url.pathname.replace('/api/v2/organizations/example', '');
    seen.push(path);
    if (path === '/members/count') return Response.json({ total: 2 });
    if (path === '/locations') return Response.json({ results: [{ name: 'Fixture location' }] });
    if (path === '/members' && url.searchParams.get('$cursorNext') === 'second') {
      expect(url.searchParams.get('$limit')).toBe('1');
      return Response.json({ results: [{ name: 'B' }], cursorNext: null });
    }
    if (path === '/members') {
      expect(url.searchParams.get('$limit')).toBe('2');
      return Response.json({ results: [{ name: 'A' }], cursorNext: 'second' });
    }
    throw new Error('Unexpected route');
  });
  const sdk = new OfficeRnDClient({
    clientId: 'fixture',
    clientSecret: 'fixture',
    organizationSlug: 'example',
    apiVersion: 'v2',
    logLevel: 'silent',
  });
  const server = createServer(sdk);
  const client = new Client({ name: 'contract-test', version: '1' });
  const [left, right] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(right);
    await client.connect(left);
    expect((await client.listTools()).tools.map((t) => t.name)).not.toContain(
      'configure_officernd',
    );
    const call = async (name: string, args: Record<string, unknown> = {}) => {
      const r = await client.callTool({ name, arguments: args });
      expect(r.isError).not.toBe(true);
      const c = (r.content as { type: string; text: string }[])[0];
      expect(c.type).toBe('text');
      return JSON.parse(c.text);
    };
    expect(await call('list_members', { limit: 2 })).toEqual([{ name: 'A' }, { name: 'B' }]);
    expect(await call('count_members')).toEqual({ count: 2 });
    expect(await call('list_locations', { limit: 1 })).toEqual([{ name: 'Fixture location' }]);
    expect(seen).toEqual(['/members', '/members', '/members/count', '/locations']);
  } finally {
    await client.close();
    await server.close();
  }
});
