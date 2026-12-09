import { afterEach, describe, expect, it, vi } from 'vitest';
import { OfficeRnDClient } from './client.js';

function setup() {
  const client = new OfficeRnDClient({
    clientId: 'example',
    clientSecret: 'test',
    organizationSlug: 'example',
    logLevel: 'silent',
  });
  vi.spyOn(client.tokenManager, 'getToken').mockResolvedValue('test');
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  return { client, fetchMock };
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
describe('OfficeRnD API v2', () => {
  it('reads the numeric total from CountResultDto', async () => {
    const { client, fetchMock } = setup();
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ total: 57, groups: [] })));
    await expect(client.count('/members', { status: 'active' })).resolves.toEqual(57);
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://app.officernd.com/api/v2/organizations/example/members/count?status=active',
    );
  });
  it('does not invent a count or scan records on an API error', async () => {
    const { client, fetchMock } = setup();
    fetchMock
      .mockResolvedValueOnce(new Response('{}'))
      .mockResolvedValueOnce(new Response('', { status: 403 }));
    await expect(client.count('/members')).rejects.toThrow('Unexpected count');
    await expect(client.count('/members')).rejects.toThrow('HTTP 403');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('sends the documented PUT request for an update', async () => {
    const { client, fetchMock } = setup();
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    await client.update('/members', 'A/B', { name: 'Test' });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/members/A%2FB'),
      expect.objectContaining({ method: 'PUT', body: '{"name":"Test"}' }),
    );
    await expect(client.delete('/members', '..')).rejects.toThrow('Expected a resource ID');
  });
  it.each([500, 429, 401])('does not replay a failed write (%s)', async (status) => {
    const { client, fetchMock } = setup();
    fetchMock.mockResolvedValue(new Response('error', { status }));
    await expect(client.create('/payments', {})).rejects.toThrow(`HTTP ${status}`);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('does not replay a write when the response is lost', async () => {
    const { client, fetchMock } = setup();
    fetchMock.mockRejectedValue(new Error('Connection lost'));
    await expect(client.create('/bookings', {})).rejects.toThrow('Connection lost');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('honors Retry-After on a throttled read', async () => {
    const { client, fetchMock } = setup();
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 429, headers: { 'Retry-After': '0' } }))
      .mockResolvedValueOnce(new Response('{"total":0}'));
    await expect(client.count('/members')).resolves.toBe(0);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
