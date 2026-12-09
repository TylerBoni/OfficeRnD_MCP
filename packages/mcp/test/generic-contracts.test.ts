import { expect, it, vi } from 'vitest';
import { AjvJsonSchemaValidator } from '@modelcontextprotocol/sdk/validation/ajv';
import { RESOURCES } from '@officernd/sdk';
import { buildTools } from '../src/server.js';

it('publishes valid input schemas for every documented resource operation', () => {
  const tools = buildTools({ current: null });
  const v = new AjvJsonSchemaValidator();
  for (const res of RESOURCES) {
    for (const verb of res.operations) {
      const name = res.contracts[verb]!.name;
      const t = tools.find((t) => t.name === name)!;
      expect(() => v.getValidator(t.inputSchema), name).not.toThrow();
    }
  }
});

it('uses documented nested paths, write options and DELETE bodies', async () => {
  const client = {
    config: { apiVersion: 'v2' },
    list: vi.fn(),
    create: vi.fn(),
    http: { request: vi.fn() },
  };
  const tools = buildTools({ current: client as never });
  const call = (name: string, args: Record<string, unknown>) =>
    tools.find((t) => t.name === name)!.handler(args);
  await call('list_ticket_comments', { ticketId: 'a/b', limit: 1 });
  expect(client.list).toHaveBeenCalledWith('/ticket-comments/a%2Fb', { $limit: 1 });
  await call('create_checkin', { memberId: 'a/b', data: { location: 'x', start: '2026-12-01' } });
  expect(client.create).toHaveBeenCalledWith('/checkins/a%2Fb', {
    location: 'x',
    start: '2026-12-01',
  });
  await call('delete_payment_detail', { id: 'p', data: { member: 'm' } });
  expect(client.http.request).toHaveBeenCalledWith(
    'DELETE',
    '/payment-details/p',
    { member: 'm' },
    {},
  );
  await call('delete_booking', { id: 'b', query: { isSilent: false } });
  expect(client.http.request).toHaveBeenCalledWith('DELETE', '/bookings/b', undefined, {
    isSilent: false,
  });
  await expect(call('list_members', { filters: { unsupported: 'x' } })).rejects.toThrow(
    'Undocumented',
  );
});
